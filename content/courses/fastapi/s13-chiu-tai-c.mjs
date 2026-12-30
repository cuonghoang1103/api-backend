/** Chương 13, Bài 13.3: đặt trần và từ chối. Đo trên một máy đang bận, chỉ kết luận theo tỉ lệ. 30/12/2026: FastAPI 0.168.4, Uvicorn 0.58.0, Python 3.14.6. */
import { bai, h, p, ul, ol, bang, bay, kexau, chay, hinh, o } from './_chung.mjs';

const CUA = `
import asyncio
from math import ceil

from fastapi import HTTPException


class Door:
    """⟦so many places, so many in line, and nobody waits longer than this|||ngần này chỗ, ngần này người xếp hàng, và không ai chờ quá chừng này⟧"""

    def __init__(self, places: int, line: int, patience: float):
        self.places = asyncio.Semaphore(places)
        self.line, self.patience = line, patience
        self.waiting = 0

    def full(self) -> HTTPException:
        later = {"Retry-After": str(max(1, ceil(self.patience)))}
        return HTTPException(503, "too many at the moment", headers=later)

    async def __call__(self):
        if self.places.locked() and self.waiting >= self.line:
            raise self.full()
        self.waiting += 1
        try:
            async with asyncio.timeout(self.patience):
                await self.places.acquire()
        except TimeoutError:
            raise self.full() from None
        finally:
            self.waiting -= 1
        try:
            yield
        finally:
            self.places.release()
`;
const LAB3 = chay({ id: '13-3-lab', o: '13-3-door', tep: { 'door.py': `${CUA}`, 'try_it.py': `
import asyncio
from collections import Counter

import httpx2
from fastapi import Depends, FastAPI

from door import Door


def shop(door: Door, seconds: float, crash: bool = False) -> httpx2.AsyncClient:
    app = FastAPI()

    @app.get("/", dependencies=[Depends(door)])
    async def work():
        await asyncio.sleep(seconds)
        return 1 / (0 if crash else 1)

    line = httpx2.ASGITransport(app, raise_app_exceptions=False)
    return httpx2.AsyncClient(transport=line, base_url="http://test")


async def together(web: httpx2.AsyncClient, n: int) -> str:
    answers = await asyncio.gather(*(web.get("/") for _ in range(n)))
    codes = Counter(answer.status_code for answer in answers)
    refused = [a for a in answers if a.status_code == 503]
    later = [a.headers.get("retry-after", "?") for a in refused]
    whole = all(word.isdigit() and int(word) >= 1 for word in later)
    return f"{dict(sorted(codes.items()))}" + ("" if whole else " Retry-After?")


async def main() -> None:
    web = shop(Door(2, 3, 1), 0.05)
    print("2 places, 3 in line, 9 come:   ", await together(web, 9))
    print("a moment later:                ", await together(web, 5))
    web = shop(Door(1, 5, 0.15), 0.4)
    print("nobody waits 0.4 s:            ", await together(web, 4))
    web = shop(Door(1, 0, 1), 0.01)
    print("no line, one after the other:  ", await together(web, 1), end=" ")
    print(await together(web, 1))
    web = shop(Door(1, 1, 1), 0.01, crash=True)
    print("a crash gives the place back:  ", await together(web, 1), end=" ")
    print(await together(web, 1))
    web = shop(Door(1, 1, 1), 0.2)
    inside, waits = (asyncio.create_task(web.get("/")) for _ in range(2))
    await asyncio.sleep(0.05)
    waits.cancel()  # ⟦hangs up while standing in line|||đang xếp hàng thì cúp máy⟧
    await asyncio.sleep(0.05)
    third = await web.get("/")
    first = await inside
    print("the place in line is free:     ", third.status_code, first.status_code)


asyncio.run(main())
` }, lenh: 'uv run try_it.py' });

const B3 = bai({
  so: '13.3', slug: 'fa-13-3-tu-choi-tu-te', ten: ['Ceilings, and refusing politely', 'Đặt trần, và từ chối cho tử tế'],
  h2: ['“We are full tonight”', '“Tối nay quán hết chỗ”'],
  moTa: 'Khi khách tới gấp đôi sức chở: không có trần thì hai phần ba công việc làm cho người đã bỏ đi, có trần thì việc nào làm cũng tới tay người nhận. Lớp Door ba mươi dòng, max_concurrency, hàng đợi ngắn, 503 kèm Retry-After, --limit-concurrency và cơn bão thử lại.',
  lead: ['A restaurant with ten tables. On Saturday two hundred people come. The landlord can never say no: he puts everybody in the corridor, takes all the orders, and the kitchen cooks in the order of arrival. At ten o’clock the food for the guests of seven o’clock is ready. They went home long ago. The kitchen has cooked the whole evening at full power, and nobody has eaten.', 'Một quán ăn có mười bàn. Tối thứ Bảy hai trăm người tới. Ông chủ không biết nói không: ông cho tất cả đứng ngoài hành lang, nhận hết các món gọi, và bếp nấu theo thứ tự ai tới trước. Mười giờ đêm, món của khách tới lúc bảy giờ đã xong. Họ về nhà từ lâu rồi. Bếp nấu hết công suất cả buổi tối, và chẳng ai được ăn.'],
  khoi: [
    h('1. The evening at the restaurant', '1. Buổi tối ở quán ăn'),
    p('Five label printers, 0.05 s per label: more than 100 per second are impossible (Little’s law from 13.2). First 80 come per second, then 200, and a customer hangs up after one second. Beside them somebody asks for `/track`, which has nothing to do with labels. Three houses: without any ceiling; with `max_concurrency=5` from Lesson 3.4, so an endless line; and with a **door**: 5 places, at most 10 in line, nobody waits longer than 0.3 s.', 'Năm máy in nhãn, mỗi nhãn 0,05 s: nhiều hơn 100 nhãn mỗi giây là bất khả (định luật Little ở 13.2). Đầu tiên mỗi giây có 80 người tới, rồi 200, và khách chờ một giây là cúp máy. Bên cạnh họ có người hỏi `/track`, chẳng liên quan gì tới nhãn. Ba ngôi nhà: không có trần; có `max_concurrency=5` của Bài 3.4, tức là hàng dài vô tận; và có một **cánh cửa**: 5 chỗ, nhiều nhất 10 người xếp hàng, không ai chờ quá 0,3 s.'),
    chay({ id: '13-3-sap', o: '13-3-evening', motLan: true, co: ['serve.py', 'load.py'], tep: { 'door.py': CUA, 'main.py': `
import os
import time
from threading import Semaphore
from typing import Annotated

from fastapi import Depends, FastAPI

from door import Door


async def nobody_at_the_door():
    yield


HOUSES = {
    "no ceiling": Depends(nobody_at_the_door),
    "endless line": Depends(nobody_at_the_door, max_concurrency=5),
    "door": Depends(Door(places=5, line=10, patience=0.3)),
}
Entry = Annotated[None, HOUSES[os.environ.get("HOUSE", "door")]]
app = FastAPI()
printers = Semaphore(5)
printed: list[str] = []


@app.get("/label")
def label(entry: Entry):
    with printers:
        time.sleep(0.05)
        printed.append("label")
    return "here you are"


@app.get("/track")
def track():
    return "on the way"


@app.get("/printed")
async def count():
    return len(printed)
`, 'guests.py': `
import asyncio

from load import measure


async def evening(url: str, rate: int):
    guests = {"seconds": 5, "warm": 0, "patience": 1}
    return await asyncio.gather(
        measure(url + "/label", rate=rate, **guests),
        measure(url + "/track", rate=10, **guests),
    )
`, 'evening.py': `
import asyncio

import httpx2

from guests import evening
from main import HOUSES
from serve import serving

for rate in (80, 200):
    print(f"{rate} per second")
    for name in HOUSES:
        with serving("main:app", "--log-level", "error", HOUSE=name) as house:
            labels, track = asyncio.run(evening(house.url, rate))
            made = httpx2.get(house.url + "/printed", timeout=30).json()
        good = len(labels.good)
        print(f"  {name:<13} printed {made:>3}   received {good:>3}", end="   ")
        print(f"p95 {labels.p(95):4.0f} ms   /track failed {track.bad} of 50")
` }, lenh: 'uv run evening.py' }),
    p('With 80 per second all three are equal; a door that is not needed costs nothing. With 200 per second:', 'Mỗi giây 80 người thì ba nhà như nhau; cánh cửa chưa cần tới thì chẳng tốn gì. Khi mỗi giây 200 người:'),
    ul(['**No ceiling:** the printers work at full power, and two thirds of the labels are for people who have hung up. Only the few who came at the very beginning got something. And `/track` dies as well, because all 40 threads stand in front of the printers.', '**Không trần:** máy in chạy hết công suất, mà hai phần ba số nhãn là in cho người đã cúp máy. Chỉ vài người tới lúc đầu là nhận được. Và `/track` cũng chết theo, vì cả 40 luồng đang đứng chờ máy in.'],
      ['**Endless line:** `/track` is saved, the people wait without a thread. For the labels nothing is gained: still a line in which everybody gives up before his turn. (`max_concurrency` counts as long as the dependency is open. Without its `yield` it would be closed at once and count nothing.)', '**Hàng vô tận:** `/track` được cứu, vì người ta đứng chờ mà không ôm luồng. Còn nhãn thì chẳng khá hơn: vẫn là cái hàng mà ai cũng bỏ cuộc trước khi tới lượt. (`max_concurrency` chỉ đếm trong lúc dependency còn mở. Không có `yield` thì nó đóng ngay và chẳng đếm được gì.)'],
      ['**Door:** every label that was printed has been received, almost three times as many people are served, in under 0.2 s. The others learn at once that it does not work, instead of after a second of hope.', '**Cánh cửa:** nhãn nào in ra cũng có người nhận, số người được phục vụ nhiều gần gấp ba, chưa tới 0,2 s. Những người còn lại biết ngay là không được, thay vì hy vọng suốt một giây.']),
    p('That is the whole secret: **above the ceiling you can no longer serve everybody. You can only choose whether you serve some, or nobody.**', 'Toàn bộ bí quyết nằm ở đây: **quá trần thì không thể phục vụ tất cả nữa. Bạn chỉ còn được chọn: phục vụ một số người, hay không ai cả.**'),
    h('2. The door, piece by piece', '2. Mổ xẻ cánh cửa'),
    hinh(`
                 places taken          line full?
 guest ─▶ door ───────────────▶ line ─────────────▶ 503, Retry-After
           │ free                │  patience over ─▶ 503, Retry-After
           ▼                     ▼  a place is free
          work ◀─────────────────┘
`, `
                  hết chỗ              hàng đầy?
 khách ─▶ cửa ───────────────▶ hàng ─────────────▶ 503, Retry-After
           │ còn chỗ            │  hết kiên nhẫn ─▶ 503, Retry-After
           ▼                    ▼  có chỗ trống
       được phục vụ ◀───────────┘
`),
    p('Look at `door.py` above again. It is an `async def`, so whoever stands in line occupies no thread. The semaphore counts the places. The `yield` is the time of the work, and `finally` gives the place back, also after a crash. How do you choose the three numbers?', 'Nhìn lại `door.py` ở trên. Nó là `async def`, nên ai đứng xếp hàng thì không ôm luồng nào. Semaphore đếm số chỗ. `yield` là khoảng thời gian làm việc, và `finally` trả chỗ lại, kể cả sau một vụ sập. Chọn ba con số thế nào?'),
    bang([['Number', 'Con số'], ['From where', 'Lấy từ đâu'], ['Here', 'Ở đây']],
      [['`places`', '`places`'], ['how many the narrowest place carries: connections, printers, what the partner allows', 'chỗ hẹp nhất chở được bao nhiêu: đường dây, máy in, mức đối tác cho phép'], ['5 printers', '5 máy in']],
      [['`line`', '`line`'], ['the wait that is still pleasant × how many per second get done', 'mức chờ vẫn còn dễ chịu × số việc xong mỗi giây'], ['0.1 s × 100 = 10', '0,1 s × 100 = 10']],
      [['`patience`', '`patience`'], ['clearly less than the time after which the caller gives up', 'ngắn hơn hẳn lúc người gọi bỏ cuộc'], ['0.3 s, they hang up after 1 s', '0,3 s, còn họ 1 s mới cúp máy']]),
    p('The line is short on purpose. A line helps against a gust of wind, ten people at the same moment. It does not help against steady rain: if more come than leave, **any** line becomes full, and a longer one only lets everybody wait longer. And the door belongs in front of the expensive route, not in front of the house: `/track` and `/health` go past it.', 'Hàng ngắn là cố ý. Hàng đợi giúp chống một cơn gió giật: mười người tới cùng một lúc. Nó không chống được mưa dầm: người tới nhiều hơn người ra thì hàng **nào** cũng đầy, hàng dài hơn chỉ khiến mọi người chờ lâu hơn. Và cánh cửa đặt trước đường đắt tiền, đừng đặt trước cả ngôi nhà: `/track` và `/health` đi bên cạnh nó.'),
    o('A dependency with `yield` is closed only after the answer has been sent (Lesson 3.2). Somebody who reads slowly therefore keeps his place. For short JSON answers `Depends(door, scope="function")` gives it back earlier; for a stream (Chapter 7) the default is right, because there the work happens **during** the sending.', 'Dependency có `yield` chỉ đóng lại sau khi câu trả lời đã gửi xong (Bài 3.2). Vậy người nào đọc chậm thì vẫn giữ chỗ. Với câu trả lời JSON ngắn, `Depends(door, scope="function")` trả chỗ sớm hơn; còn với dòng chảy (Chương 7) thì mặc định là đúng, vì ở đó việc diễn ra **trong lúc** gửi.'),
    h('3. The last wall', '3. Bức tường cuối cùng'),
    p('Uvicorn has a ceiling of its own: `--limit-concurrency 20`. Nothing to program. We let the evening come once more, over the house without a door:', 'Uvicorn có sẵn một cái trần: `--limit-concurrency 20`. Chẳng phải viết gì. Ta cho buổi tối ấy lặp lại, với ngôi nhà không có cửa:'),
    chay({ id: '13-3-uv', o: '13-3-evening', motLan: true, co: ['serve.py', 'load.py'], tep: { 'wall.py': `
import asyncio

from guests import evening
from serve import serving

wall = ("--limit-concurrency", "20", "--log-level", "error")
with serving("main:app", *wall, HOUSE="no ceiling") as house:
    labels, track = asyncio.run(evening(house.url, 200))
print("labels: ", dict(labels.codes))
print("/track: ", dict(track.codes))
` }, lenh: 'uv run wall.py' }),
    p('It works, and it hits everybody: `/track` is refused as often as the labels, although it would cost nothing. So does `/health/ready`, and then the load balancer believes that this server is dead, takes it away, and the next one gets its guests in addition. That is how one full server becomes five dead ones. Therefore: the wall far above, as protection against running out of memory; the doors in front of the expensive routes far below, so that the wall is never touched. (Its answer is plain text without `Retry-After`; your app never sees these requests.)', 'Nó có tác dụng, và nó đánh trúng tất cả: `/track` bị từ chối nhiều ngang với nhãn, dù nó chẳng tốn gì. `/health/ready` cũng thế, và lúc đó bộ cân bằng tải tưởng máy này đã chết, rút nó ra, máy kế bên phải gánh thêm khách của nó. Một máy đầy biến thành năm máy chết theo đúng cách ấy. Vậy: bức tường đặt thật cao, để khỏi cạn bộ nhớ; những cánh cửa trước các đường đắt tiền thì đặt thấp hơn hẳn, sao cho không bao giờ chạm tới tường. (Câu trả lời của nó là chữ trơn, không có `Retry-After`; ứng dụng của bạn không hề thấy các yêu cầu này.)'),
    h('4. “Come back later” means when?', '4. “Lát nữa quay lại” là lúc nào?'),
    p('A refusal is a question put off. If all the refused come back at the same moment, you have the same evening again. We calculate it: 200 people at once, 20 can be served per second. Three landlords say three different things to those who are refused:', 'Từ chối là hoãn câu hỏi lại. Nếu mọi người bị từ chối quay lại cùng một lúc thì bạn có lại đúng buổi tối ấy. Ta tính thử: 200 người cùng tới, mỗi giây phục vụ được 20. Ba ông chủ nói ba câu khác nhau với người bị từ chối:'),
    chay({ id: '13-3-lai', o: '13-3-again', tep: { 'again.py': `
from collections import Counter
from random import Random

ABLE = 20  # ⟦served per second|||mỗi giây phục vụ được⟧
dice = Random(1)


def in_two_seconds(place: int) -> int:
    return 2


def somewhen(place: int) -> int:
    return dice.randint(1, 10)


def your_turn(place: int) -> int:
    return place // ABLE + 1


for says in (in_two_seconds, somewhen, your_turn):
    knocks, second, calls = Counter({0: 200}), 0, 0
    while knocks.total():
        now = knocks.pop(second, 0)
        calls += now
        for place in range(max(0, now - ABLE)):
            knocks[second + says(place)] += 1
        second += 1
    print(f"{says.__name__:<15} all served after {second:>2} s, {calls:>4} knocks")
` }, lenh: 'uv run again.py' }),
    p('A fixed `Retry-After: 2` for everybody creates waves: each time all of them at the door, in between an empty kitchen. A random time spreads them. Best of all is the number at the butcher’s counter: whoever is told honestly when his turn is, knocks only once more. You know the arithmetic: how many have been refused, divided by how many you manage per second. For most services “random between 1 and 10” is enough. And if **you** are the caller: respect `Retry-After`, wait longer after each failure, with a random part, and stop after a few times (Lesson 6.4).', 'Nói `Retry-After: 2` cố định cho tất cả thì sinh ra sóng: cứ mỗi đợt lại đủ mặt trước cửa, giữa các đợt thì bếp trống. Thời gian ngẫu nhiên thì rải họ ra. Tốt nhất là tấm số ở quầy thịt: ai được cho biết thật thà khi nào tới lượt mình thì chỉ gõ cửa thêm một lần. Phép tính bạn biết rồi: số người vừa bị từ chối chia cho số người làm xong mỗi giây. Phần lớn dịch vụ chỉ cần “ngẫu nhiên từ 1 tới 10” là đủ. Còn khi **bạn** là người gọi: hãy nghe theo `Retry-After`, mỗi lần hỏng lại chờ lâu hơn, có phần ngẫu nhiên, và thử vài lần thì thôi (Bài 6.4).'),
    bang([['Code', 'Mã'], ['Says', 'Nói rằng'], ['Who decides', 'Ai quyết định']],
      ['429', ['**You** come too often.', '**Bạn** tới nhiều quá.'], ['the limit per caller (Lesson 8.4)', 'giới hạn theo người gọi (Bài 8.4)']],
      ['503', ['**We** are full; you did nothing wrong.', '**Chúng tôi** hết chỗ; bạn chẳng làm gì sai.'], ['the door', 'cánh cửa']]),
    h('5. Saving yourself before it tips over', '5. Tự cứu trước khi sập'),
    ul(['**Leave out what is nice to have.** Full? Then the list without the pretty map, yesterday’s report from the cache, the chat without the long memory. Decide in daylight what may be missing, not on Saturday evening.', '**Bớt những thứ có thì đẹp.** Đông quá à? Vậy trả danh sách không kèm bản đồ, đưa báo cáo hôm qua trong cache, chat thì bớt phần nhớ dài. Hãy quyết định cái gì được phép thiếu vào lúc bình thường, đừng đợi tới tối thứ Bảy.'],
      ['**Put it into the queue.** What does not have to be ready at once goes into the table of Chapter 6, and the answer is 202: “accepted, look here later”. The line then stands in the database, survives a restart and may be long.', '**Cho vào hàng đợi.** Việc gì không cần xong ngay thì đưa vào bảng của Chương 6, và trả 202: “đã nhận, lát xem ở đây”. Khi đó hàng người nằm trong cơ sở dữ liệu, sống qua lần khởi động lại, và được phép dài.'],
      ['**Give every wait an end:** `pool_timeout`, `statement_timeout`, `timeout=` for the partner. A house in which nothing waits for ever recovers by itself as soon as fewer people come.', '**Cái chờ nào cũng phải có hồi kết:** `pool_timeout`, `statement_timeout`, `timeout=` cho đối tác. Trong một ngôi nhà không có gì chờ mãi mãi, hễ bớt khách là nó tự hồi lại.'],
      ['**Write each refusal into the numbers** (Lesson 10.5). Ten 503 a day are the door doing its job. Ten per minute mean: a second server, or a faster route.', '**Ghi mỗi lần từ chối vào số đo** (Bài 10.5). Mười cái 503 mỗi ngày là cánh cửa đang làm việc của nó. Mười cái mỗi phút nghĩa là: cần máy thứ hai, hoặc cần làm đường ấy nhanh lên.']),
    bay(['the door with one place too few', 'cánh cửa thiếu một chỗ'], 'The obvious version asks only `if self.waiting >= self.line`. With `line=0` it refuses everybody, even in an empty restaurant, because `0 >= 0`. First ask whether a place is free. And two workers have two doors: places that must hold for the whole house (“the partner allows 20”) are divided by the number of workers, or counted in a common place such as Redis (Lesson 8.6).', 'Cách viết đầu tiên ai cũng nghĩ ra chỉ hỏi `if self.waiting >= self.line`. Với `line=0`, nó từ chối tất cả, kể cả khi quán trống trơn, vì `0 >= 0`. Phải hỏi có chỗ trống không đã. Và hai worker thì có hai cánh cửa: số chỗ phải đúng cho cả nhà (“đối tác cho tối đa 20”) thì chia cho số worker, hoặc đếm ở một nơi chung như Redis (Bài 8.6).'),
    kexau('A ceiling for everybody is a present to somebody who wants to lock the others out: five slow requests, always the same person, and all five places are taken. The door says 503 to the honest customers, exactly as programmed.\nDefence: the limit per caller (8.4) stands **in front of** the door, and a logged-in person gets at most one or two of the places at the same time. And no work before the door that costs something: it must be the first dependency, before the session and before reading a large body.', 'Một cái trần chung cho tất cả là món quà cho kẻ muốn khoá người khác ở ngoài: năm yêu cầu chậm, lần nào cũng của cùng một người, thế là hết năm chỗ. Cánh cửa nói 503 với khách tử tế, đúng y như bạn lập trình.\nCách phòng: giới hạn theo người gọi (8.4) đứng **trước** cánh cửa, và mỗi người đã đăng nhập chỉ được giữ một hai chỗ cùng lúc. Trước cánh cửa cũng đừng làm việc gì tốn kém: nó phải là dependency đầu tiên, trước session và trước khi đọc một thân yêu cầu lớn.'),
  ],
  lab: { phut: 60, viec: [
    ['Close this page and write `door.py` yourself: `Door(places, line, patience)`, used as `Depends(door)`. A free place: in at once, also with `line=0`. No place, line not full: wait, at most `patience` seconds. Otherwise 503 with `Retry-After` in whole seconds, at least 1.', 'Đóng trang này lại và tự viết `door.py`: `Door(places, line, patience)`, dùng như `Depends(door)`. Còn chỗ: vào ngay, kể cả khi `line=0`. Hết chỗ mà hàng chưa đầy: chờ, nhiều nhất `patience` giây. Còn lại: 503 kèm `Retry-After` là số giây nguyên, ít nhất 1.'],
    ['The place comes back after a crash. Whoever hangs up while standing in line no longer stands in line.', 'Sập thì chỗ vẫn được trả lại. Ai cúp máy lúc đang xếp hàng thì không còn chiếm chỗ trong hàng.'],
    ['In your project from Chapter 11: a door in front of the question to the model. How many places? Calculate it with Little’s law from what the model service allows, and write the calculation as a comment.', 'Trong dự án Chương 11 của bạn: đặt một cánh cửa trước câu hỏi gửi cho mô hình. Bao nhiêu chỗ? Tính bằng định luật Little từ mức mà dịch vụ mô hình cho phép, và ghi phép tính vào chú thích.'],
  ], dat: ['the test gives the output below.', 'bài thử ra đúng kết quả ở dưới.'], giai: [LAB3] },
  tu: [['overload', 'More arrive than can leave.', 'Người tới nhiều hơn người ra.', 'quá tải'], ['load shedding', 'Refusing some in order to serve the others.', 'Từ chối một số để phục vụ được số còn lại.', 'cắt bớt tải'], ['backpressure', 'Making the line visible to those who come.', 'Cho người tới biết là đang có hàng.', 'áp lực ngược'], ['retry storm', 'All the refused come back at the same time.', 'Mọi người bị từ chối cùng quay lại một lúc.', 'cơn bão thử lại']],
  chot: [['A quick no is better than a yes that comes too late.', 'Nói không cho nhanh còn hơn nói có mà quá muộn.'], ['A short line in front of the narrowest place.', 'Một hàng ngắn, đặt trước chỗ hẹp nhất.'], ['Say when to come back, and not the same to everybody.', 'Nói khi nào quay lại, và đừng nói với ai cũng một giờ.']],
  nguon: [['Uvicorn: Settings', ['`--limit-concurrency`, `--backlog`, `--timeout-keep-alive`.', '`--limit-concurrency`, `--backlog`, `--timeout-keep-alive`.'], 'https://uvicorn.dev/settings/#resource-limits'], ['MDN: Retry-After', ['The header and its two spellings.', 'Header này và hai cách ghi của nó.'], 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After']],
  lien: [[['API Design 8.4', 'API Design 8.4'], ['Leaving something out instead of falling over.', 'Bớt một phần thay vì sập cả.'], '/courses/api-design/learn?lessonSlug=api-8-4-suy-giam'], [['Performance 1.3', 'Performance 1.3'], ['The curve that suddenly goes up.', 'Đường cong bỗng dựng đứng.'], '/courses/performance-load-testing/learn?lessonSlug=perf-1-3-bao-hoa']],
});

export default [B3];
