/** Chương 11, Bài 11.3 và 11.4: chấm và thử dự án, đưa lên và kể lại. Bộ chấm Lab 11 thử từ hai phía bằng _du-lieu/thu-lab.py 11. */
import fs from 'node:fs';
import { bai, h, p, ul, ol, bang, bay, kexau, ma, chay, o, hinh, phaiRa } from './_chung.mjs';

const LG = (t) => fs.readFileSync(new URL(`./_du-lieu/lab11/a/${t}`, import.meta.url), 'utf8');
const DU_AN = Object.fromEntries(['main.py', 'prepare.py', 'tables.py', 'writer.py'].map((t) => [t, LG(t)]));
const SO_LOI = (fs.readFileSync(new URL('./_du-lieu/lab11/loi.py', import.meta.url), 'utf8').match(/^ {2}\("[ab]"/gm) ?? []).length;
// Hai khối dưới chạy bằng lời giải thứ nhất. Mã của nó KHÔNG hiện trên trang và không vào gói: trang chỉ cho xem kết quả.
const CHAM = chay({ id: '11-3-cham', o: '11-project', motLan: true, co: ['world.py', 'pg.py', 'check_lab11.py'], tep: DU_AN, lenh: 'uv run check_lab11.py' });
const OUT = `
import httpx2

import model
from serve import serving
from smoke import smoke

key = "0123456789abcdef" * 2  # ⟦only for this rehearsal|||chỉ cho lần diễn tập này⟧
model.start()
with serving("main:app", CHAT_KEY=key) as house:
    ready = httpx2.get(house.url + "/health/ready").status_code
    print("inside  /health/ready ", ready)
    with serving("gate:app", port=8080, GATE="8000") as gate:
        smoke(gate.url, "C01", "pretend-C01")
`;
const SMOKE = `
import json
import sys
import time

import httpx2


def smoke(url: str, name: str, password: str) -> None:
    with httpx2.Client(base_url=url, timeout=20) as web:
        print("outside /health/ready ", web.get("/health/ready").status_code)
        form = {"username": name, "password": password}
        paper = web.post("/v1/token", data=form).raise_for_status().json()
        web.headers["Authorization"] = "Bearer " + paper["access_token"]
        chat = web.post("/v1/chats", json={"title": "smoke"}).json()["id"]
        text = {"text": "Where is my parcel?"}
        ids = web.post(f"/v1/chats/{chat}/messages", json=text).json()
        start, times = time.perf_counter(), []
        with web.stream("GET", f"/v1/answers/{ids['answer']}/events") as events:
            for line in events.iter_lines():
                if line.startswith("data: "):
                    times.append(time.perf_counter() - start)
                    last = json.loads(line.removeprefix("data: "))
        print("the last event        ", last)
        flows = times[-1] - times[0] > 0.5
        print("words arrive          ", "one by one" if flows else "ALL AT ONCE")
        answer = web.get(f"/v1/chats/{chat}").json()["messages"][-1]
        words = len(answer["text"].split())
        print("saved                 ", answer["state"], words)
        print("tidied up             ", web.delete(f"/v1/chats/{chat}").status_code)


if __name__ == "__main__":
    smoke(*sys.argv[1:4])
`;
const RA_PHO = chay({ id: '11-4-ra', o: '11-out', co: ['world.py', 'pg.py', 'serve.py', 'gate.py', 'model.py'], tep: { ...DU_AN, 'smoke.py': SMOKE, 'rehearse.py': OUT }, truoc: ['uv run prepare.py'], lenh: 'uv run rehearse.py' });

const B3 = bai({
  so: '11.3', slug: 'fa-11-3-test-toan-dien', ten: ['Testing the whole flow', 'Test toàn bộ luồng'],
  h2: ['The marker, and the tests that are yours', 'Bộ chấm, và những bài test của chính bạn'],
  moTa: 'Bộ chấm 70 điểm đứng từ ngoài, qua HTTP, đóng vai cả mô hình lẫn khách; thang 100 điểm của dự án. Rồi các bài test của riêng bạn: mô hình giả ngay trong test, người lạ không đọc được, đứt giữa chừng không mất chữ, và phá mã để xem test nào đỏ.',
  lead: ['At the driving test somebody sits beside you who has never seen your car. He does not look under the bonnet. He says “turn left” and watches what happens. `check_lab11.py` is this examiner. But when you have your licence nobody sits beside you any more, and then you need the little lamps on the dashboard that light up by themselves. Those you have to build yourself.', 'Khi thi bằng lái, bên cạnh bạn là một người chưa từng thấy chiếc xe của bạn. Người ấy không mở nắp máy ra xem. Người ấy nói “rẽ trái” rồi nhìn xem chuyện gì xảy ra. `check_lab11.py` là vị giám khảo đó. Nhưng có bằng rồi thì chẳng còn ai ngồi cạnh nữa, và khi đó bạn cần mấy chiếc đèn nhỏ trên bảng đồng hồ tự sáng lên. Những chiếc đèn ấy bạn phải tự lắp.'],
  khoi: [
    h('1. The examiner', '1. Vị giám khảo'),
    p('`uv run check_lab11.py` runs `prepare.py` twice, starts `main.py` itself and plays the model and ten customers. It empties the database of this folder. `uv run check_lab11.py 3 4` runs only groups 3 and 4.', '`uv run check_lab11.py` chạy `prepare.py` hai lần, tự bật `main.py`, và đóng vai cả mô hình lẫn mười khách hàng. Nó xoá sạch cơ sở dữ liệu của thư mục này. `uv run check_lab11.py 3 4` chỉ chạy nhóm 3 và 4.'),
    phaiRa(CHAM),
    bang([['What', 'Phần'], ['Who marks', 'Ai chấm'], ['Points', 'Điểm']],
      [['Fourteen groups, 5 points each', 'Mười bốn nhóm, mỗi nhóm 5 điểm'], '`check_lab11.py`', '70'],
      [['Your own tests (part 3)', 'Test của riêng bạn (mục 3)'], ['a person, who breaks one line of your code', 'một người khác, phá một dòng mã của bạn'], '10'],
      [['Half a page and the drawing (Lesson 11.4)', 'Nửa trang giấy và bản vẽ (Bài 11.4)'], ['a person', 'một người khác'], '10'],
      [['It starts on a strange machine with your `README`, and you tell the story in three minutes', 'Nó chạy được trên máy lạ chỉ nhờ `README` của bạn, và bạn kể câu chuyện trong ba phút'], ['a person', 'một người khác'], '10']),
    p(`How far to trust it: two complete solutions of different build (SQLModel with \`def\` and one thread per answer; SQLAlchemy with \`async def\` and tasks) both get 70, and ${SO_LOI} mistakes that we planted in them, one after the other, all lose points. We planted them ourselves, so we were good at finding them; no stranger has tried it yet. It measures times: if your machine is very busy, a group may turn red for no reason. Run it again.`, `Tin nó tới đâu: hai lời giải trọn vẹn dựng khác kiểu nhau (SQLModel với \`def\`, mỗi câu trả lời một luồng; SQLAlchemy với \`async def\` và tác vụ) đều đủ 70 điểm, và ${SO_LOI} lỗi do chúng tôi cài vào lần lượt từng cái đều mất điểm. Lỗi do chính chúng tôi cài nên chúng tôi giỏi tìm ra chúng; chưa có người lạ nào thử. Nó có đo thời gian: máy bạn đang quá bận thì một nhóm có thể đỏ oan. Hãy chạy lại.`),
    o('**Two rules for an honest result.** The two solutions are not in the package and not on this page; there is more than one good way, and yours may be better. And if an AI helps you: give it the contract from Lesson 11.1, never the file `check_lab11.py`. An AI that sees the questions of the examiner writes code that answers those questions, and in the interview you stand there with something that passes and that nobody understands.', '**Hai điều để kết quả là thật.** Hai lời giải không nằm trong gói, cũng không ở trang này; có nhiều cách hay, và cách của bạn có thể hay hơn. Và nếu bạn nhờ AI giúp: đưa cho nó hợp đồng ở Bài 11.1, đừng bao giờ đưa tệp `check_lab11.py`. AI mà thấy câu hỏi của giám khảo thì nó viết mã để trả lời đúng mấy câu đó, và tới lúc phỏng vấn, bạn đứng đó với một thứ qua được bài chấm mà chẳng ai hiểu.', 'warn'),
    h('2. Stuck?', '2. Bí à?'),
    bang([['Red group', 'Nhóm đỏ'], ['Look at', 'Xem lại']],
      ['1', ['the key is read when the program starts, not at the first login; `pool_pre_ping=True` for the lamp that comes back', 'khoá được đọc lúc chương trình khởi động, không phải ở lần đăng nhập đầu; `pool_pre_ping=True` để đèn tự sáng lại']],
      ['3', ['the 202 waits for the model: start a task or a thread, and return', 'số 202 đang chờ mô hình: bật một tác vụ hoặc một luồng, rồi trả về']],
      ['4', ['the text while `writing` comes from memory, not from the table', 'nội dung lúc `writing` lấy từ bộ nhớ, không lấy từ bảng']],
      ['5', ['one single place that loads a chat, with the owner in the same `WHERE`', 'đúng một chỗ nạp cuộc trò chuyện, và người chủ nằm ngay trong `WHERE` đó']],
      ['6, 7', ['`prompt.py` of Lesson 11.1; print what the model gets: `GET http://127.0.0.1:9000/last`', '`prompt.py` của Bài 11.1; in ra thứ mô hình nhận được: `GET http://127.0.0.1:9000/last`']],
      ['8', ['the same events must come out of the table: save the words so that you can cut them apart again', 'từ bảng phải ra đúng các sự kiện cũ: lưu các từ sao cho còn tách lại được']],
      ['9', ['`scope="function"`, Lesson 11.2, part 3', '`scope="function"`, Bài 11.2, mục 3']],
      ['10', ['“stop” has to wait for the writer', '“dừng” phải chờ người viết']],
      ['11', ['`read=2` in the clock of httpx2; and the last event only after the save', '`read=2` trong đồng hồ của httpx2; và sự kiện cuối chỉ phát sau khi lưu']],
      ['12', ['the partial index; `IntegrityError` becomes 409', 'chỉ mục có điều kiện; `IntegrityError` thành 409']],
      ['13', ['save twice a second; tidy up in `lifespan`', 'lưu mỗi giây hai lần; dọn dẹp trong `lifespan`']],
      ['14', ['a table of its own for the words of a day', 'một bảng riêng cho số từ trong ngày']]),
    h('3. Your own lamps', '3. Những chiếc đèn của riêng bạn'),
    p('The examiner takes half a minute and needs a clean database. For every day you want tests that run in one second and say **which rule** is broken. The trick is a model inside the test: `httpx2.MockTransport` answers instead of the network (it is the sister of the `ASGITransport` from Lesson 9.2), and you decide what it says and when it breaks. Here is the pattern with a chat application that has been shrunk to the minimum, in memory and with a header in place of the login:', 'Vị giám khảo mất nửa phút và cần một cơ sở dữ liệu sạch. Mỗi ngày thì bạn cần những bài test chạy trong một giây và nói được **luật nào** bị vỡ. Mẹo là đặt mô hình ngay trong test: `httpx2.MockTransport` trả lời thay cho mạng (nó là chị em của `ASGITransport` ở Bài 9.2), và bạn quyết định nó nói gì, hỏng lúc nào. Đây là khuôn mẫu, với một ứng dụng chat thu nhỏ hết cỡ, nằm trong bộ nhớ và dùng một header thay cho đăng nhập:'),
    chay({ id: '11-3-test', o: '11-3-tests', co: ['breaker.py'], tep: { 'main.py': `
import json
from typing import Annotated

import httpx2
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.sse import EventSourceResponse, ServerSentEvent

app = FastAPI()
chats: list[dict] = []


async def get_model():
    async with httpx2.AsyncClient(base_url="http://127.0.0.1:9000") as client:
        yield client


Me = Annotated[str, Header(alias="X-Person")]
Model = Annotated[httpx2.AsyncClient, Depends(get_model)]


def my_chat(id: int, me: Me) -> dict:
    if id >= len(chats) or chats[id]["owner"] != me:
        raise HTTPException(404, "there is no such chat")
    return chats[id]


Mine = Annotated[dict, Depends(my_chat)]


@app.post("/v1/chats", status_code=201)
def new(me: Me) -> int:
    chats.append({"owner": me, "messages": []})
    return len(chats) - 1


@app.get("/v1/chats/{id}")
def read(chat: Mine) -> list[dict]:
    return chat["messages"]


@app.post("/v1/chats/{id}/ask", response_class=EventSourceResponse)
async def ask(chat: Mine, text: str, model: Model):
    answer = {"role": "assistant", "text": "", "state": "writing"}
    chat["messages"] += [{"role": "customer", "text": text}, answer]
    try:
        body = {"prompt": f"customer: {text}"}
        async with model.stream("POST", "/v1/complete", json=body) as said:
            async for line in said.aiter_lines():
                part = json.loads(line[6:]) if line else {}
                if "text" in part:
                    answer["text"] += part["text"]
                    yield ServerSentEvent(data=part["text"], event="word")
        answer["state"] = "done"
    except httpx2.HTTPError:
        answer["state"] = "failed"
    yield ServerSentEvent(data=len(answer["text"].split()), event=answer["state"])
`, 'test_chat.py': `
import json

import httpx2
import pytest
from fastapi.testclient import TestClient

from main import app, chats, get_model


class Model:
    """⟦says what the test wants, and breaks when the test wants|||nói thứ bài test muốn, và hỏng khi bài test muốn⟧"""

    def __init__(self) -> None:
        self.words = ["Tomorrow ", "at ", "ten. "]
        self.breaks, self.asked = False, []

    async def speak(self):
        for word in self.words:
            yield f"data: {json.dumps({'text': word})}\\n\\n".encode()
        if self.breaks:
            raise httpx2.ReadError("the wire")

    def answer(self, request: httpx2.Request) -> httpx2.Response:
        self.asked.append(json.loads(request.content)["prompt"])
        return httpx2.Response(200, content=self.speak())


@pytest.fixture
def model():
    pretend = Model()

    async def instead():
        transport = httpx2.MockTransport(pretend.answer)
        way = {"transport": transport, "base_url": "http://test"}
        async with httpx2.AsyncClient(**way) as client:
            yield client

    app.dependency_overrides[get_model] = instead
    yield pretend
    app.dependency_overrides.clear()
    chats.clear()


@pytest.fixture
def an(model):
    return TestClient(app, headers={"X-Person": "C01"})


@pytest.fixture
def binh(model):
    return TestClient(app, headers={"X-Person": "C02"})


def ask(person: TestClient, chat: int) -> str:
    return person.post(f"/v1/chats/{chat}/ask?text=When?").text


def test_from_the_question_to_the_saved_answer(an, model):
    chat = an.post("/v1/chats").json()
    stream = ask(an, chat)
    assert [w for w in model.words if json.dumps(w) in stream] == model.words
    assert "event: done" in stream
    question, answer = an.get(f"/v1/chats/{chat}").json()
    assert question == {"role": "customer", "text": "When?"}
    assert answer["text"] == "Tomorrow at ten. " and answer["state"] == "done"
    assert model.asked == ["customer: When?"]


def test_a_stranger_reads_nothing_and_costs_nothing(an, binh, model):
    chat = an.post("/v1/chats").json()
    ask(an, chat)
    unknown = binh.get("/v1/chats/999")
    for answer in (
        binh.get(f"/v1/chats/{chat}"),
        binh.post(f"/v1/chats/{chat}/ask?text=hi"),
    ):
        assert (answer.status_code, answer.text) == (404, unknown.text)
    assert len(model.asked) == 1


def test_what_was_said_before_the_break_stays(an, model):
    model.breaks = True
    chat = an.post("/v1/chats").json()
    assert "event: failed" in ask(an, chat)
    answer = an.get(f"/v1/chats/{chat}").json()[-1]
    assert answer["text"] == "Tomorrow at ten. " and answer["state"] == "failed"
`, 'break_it.py': `
from breaker import run

run(
    "main.py",
    [
        ("everybody sees every chat", ' or chats[id]["owner"] != me', ""),
        ("strangers get a 403", "HTTPException(404", "HTTPException(403"),
        ("the answer is not kept", 'answer["text"] += part["text"]', "pass"),
        ("a break counts as done", 'answer["state"] = "failed"', "raise"),
        ("the question is not saved", '{"role": "customer", "text": text}, ', ""),
        ("the prompt has no role", 'f"customer: {text}"', "text"),
    ],
)
` }, lenh: 'uv run break_it.py' }),
    p('Three tests, six kinds of damage, all noticed. Your project needs the same three, and those of its own rules that hurt most when they break. Ideas: eight questions at once give one 202; the words of a deleted chat still count; after a restart nothing says `writing` any more; a line break in the question makes no second line.', 'Ba bài test, sáu kiểu hỏng, cái nào cũng bị phát hiện. Dự án của bạn cần đúng ba bài như thế, cộng thêm những luật mà khi vỡ thì đau nhất. Gợi ý: tám câu hỏi cùng lúc cho ra một số 202; từ của cuộc đã xoá vẫn được tính; khởi động lại xong không còn gì ghi `writing`; dấu xuống dòng trong câu hỏi không tạo ra dòng thứ hai.'),
    bay(['a test client that hears everything at the end', 'người nghe trong test chỉ nghe được lúc cuối'], '`.post(…).text`, as in the three tests above, waits for the whole stream before you see a word. Such a test proves **what** comes, not **when**. With `.stream(…)` from Lesson 9.4 you read piece by piece and can show that your own code does not hold the words back. What happens on the way to the guest you see only with a real server and a clock: the examiner does it, and `smoke.py` in the next lesson does it through the gate.', '`.post(…).text`, như trong ba bài test ở trên, đợi hết cả dòng chảy rồi mới đưa cho bạn. Test kiểu đó chứng minh được **cái gì** tới, không chứng minh được **lúc nào** tới. Với `.stream(…)` của Bài 9.4, bạn đọc từng mẩu và chứng minh được mã của mình không giữ chữ lại. Còn trên đường tới tay khách thì phải có máy chủ thật và đồng hồ mới thấy: vị giám khảo làm việc đó, và `smoke.py` ở bài sau làm việc đó qua cả cánh cổng.'),
    h('4. What nobody marks', '4. Những thứ không ai chấm hộ'),
    bang([['Question', 'Câu hỏi'], ['How you find out', 'Cách tự biết']],
      [['Is there a key in the history of the repository?', 'Có khoá nào nằm trong lịch sử kho mã không?'], '`git log -p | grep -n "CHAT_KEY="`'],
      [['Does the log contain passwords, tickets or questions?', 'Nhật ký có chứa mật khẩu, vé hay câu hỏi không?'], ['log in with a rare word as the password, search for it', 'đăng nhập với một từ hiếm làm mật khẩu, rồi tìm từ đó']],
      [['Does the refused login take the same time for unknown names?', 'Đăng nhập sai với tên không có thì có lâu bằng tên có không?'], ['measure 20 of each (Lesson 5.1)', 'đo mỗi loại 20 lần (Bài 5.1)']],
      [['Does it survive the second run of `prepare.py` with real data in it?', 'Có dữ liệu thật rồi mà chạy `prepare.py` lần hai thì có sao không?'], ['count the rows before and after', 'đếm số hàng trước và sau']]),
    kexau('He looks for what you have built in for yourself. `POST /v1/test/login?as=C01`, “only for the tests”. A header `X-Person` that is still accepted. `dependency_overrides` set in `main.py` when `TESTING=1`, and somebody once copied that variable to the server. In the demo above everybody is whoever he claims to be; if that ever reaches the street, he needs no password at all.\nDefence: helpers for tests live in the test files, and those do not go into the image (Lesson 10.2). `main.py` knows no word “test”. And one test goes the way of the attacker: without a ticket, with `X-Person: C01`, and it must get 401.', 'Hắn tìm những thứ bạn lắp vào cho tiện mình. `POST /v1/test/login?as=C01`, “chỉ để chạy test thôi”. Một header `X-Person` vẫn còn được nhận. `dependency_overrides` đặt trong `main.py` khi có `TESTING=1`, và có lần ai đó chép luôn biến ấy lên máy chủ. Trong ví dụ ở trên, ai xưng là ai thì là người đó; thứ ấy mà ra tới ngoài phố thì hắn chẳng cần mật khẩu nào.\nCách phòng: đồ nghề của test nằm trong tệp test, và tệp test không vào ảnh (Bài 10.2). `main.py` không biết tới chữ “test”. Và có một bài test đi đúng đường của kẻ xấu: không vé, chỉ có `X-Person: C01`, và nó phải nhận 401.'),
  ],
  lab: { phut: 600, viec: [
    ['Milestones 1 to 7 from Lesson 11.1, group after group. Commit at each green group, so that you can always go back.', 'Mốc 1 tới 7 ở Bài 11.1, từng nhóm một. Nhóm nào xanh thì commit, để lúc nào cũng quay lại được.'],
    ['Write your own tests: at least the three from part 3, and two for rules of your choice.', 'Viết test của riêng bạn: ít nhất ba bài ở mục 3, và hai bài cho hai luật bạn tự chọn.'],
    ['Write a `break_it.py` with six kinds of damage to your own code. Let somebody else think of the seventh.', 'Viết `break_it.py` với sáu kiểu phá mã của chính bạn. Kiểu thứ bảy thì nhờ người khác nghĩ.'],
  ], dat: ['70 of 70 from the machine, and each of your tests has been red once.', 'đủ 70 trên 70 của máy, và bài test nào của bạn cũng đã có lần đỏ.'] },
  tu: [['acceptance test', 'Checks from outside whether the thing does what was agreed.', 'Kiểm từ bên ngoài xem sản phẩm có làm đúng điều đã hẹn không.', 'test nghiệm thu'], ['regression', 'Something that worked and does not work any more.', 'Thứ từng chạy được, nay lại hỏng.', 'lỗi tái phát'], ['back door', 'An entrance that was meant for somebody else.', 'Lối vào vốn dành cho người khác.', 'cửa sau']],
  chot: [['The examiner says that it works; your tests say what is broken.', 'Giám khảo nói là nó chạy; test của bạn nói cái gì hỏng.'], ['A test that was never red has proved nothing.', 'Bài test chưa từng đỏ thì chưa chứng minh được gì.'], ['The marker is not for the AI.', 'Bộ chấm không phải để cho AI đọc.']],
  nguon: [['FastAPI: Testing Dependencies with Overrides', ['How a dependency is swapped in a test.', 'Cách thay một dependency trong test.'], 'https://fastapi.tiangolo.com/advanced/testing-dependencies/']],
  lien: [[['API Design 11.1', 'API Design 11.1'], ['How a design task is marked in an interview.', 'Người ta chấm một đề thiết kế trong phỏng vấn ra sao.'], '/courses/api-design/learn?lessonSlug=api-11-1-khung']],
});

const B4 = bai({
  so: '11.4', slug: 'fa-11-4-deploy-tong-ket', ten: ['Deploying it and the final checklist', 'Deploy dự án và checklist cuối khoá'],
  h2: ['Out into the street, and how you tell it', 'Đưa ra phố, và kể lại thế nào'],
  moTa: 'Diễn tập đưa dự án ra sau cổng, chỗ mà lời giải đủ 70 điểm của chúng tôi từng hỏng. Vì sao chỉ một tiến trình, lớn lên thì đi đường nào, checklist cả khoá, nửa trang giấy, và cách kể dự án trong CV và phỏng vấn, nói thật phần nào AI giúp.',
  lead: ['Seventy points on your own machine is a dress rehearsal in an empty theatre. Now the curtain goes up: a gate stands in front, the keys come from outside, and somebody who does not know you sits in the third row and asks: “Did you build that yourself?” For this question, too, you need a good answer, and it has to be a true one.', 'Bảy mươi điểm trên máy mình mới là buổi tổng duyệt trong rạp trống. Giờ thì kéo màn: phía trước có một cánh cổng, khoá tới từ bên ngoài, và ở hàng ghế thứ ba có một người không quen biết hỏi: “Cái này bạn tự làm à?” Câu hỏi ấy bạn cũng cần một câu trả lời hay, và phải là câu trả lời thật.'],
  khoi: [
    h('1. Rehearse it behind the gate', '1. Diễn tập phía sau cổng'),
    p('`smoke.py` walks once through the whole house, from the street, as a customer would (that is why it is called a smoke test: switch on, and see whether smoke comes out). `rehearse.py` starts the pretend model, your application and `gate.py` from Lesson 10.4, and lets it run. Put both into the folder of your project:', '`smoke.py` đi một vòng khắp nhà, từ ngoài phố vào, như một khách hàng (vì thế gọi là smoke test, thử khói: bật lên xem có bốc khói không). `rehearse.py` bật mô hình giả, ứng dụng của bạn và `gate.py` của Bài 10.4, rồi cho nó chạy. Chép cả hai vào thư mục dự án của bạn:'),
    ma('python', SMOKE, 'smoke.py'),
    ma('python', OUT, 'rehearse.py'),
    p('First `uv run prepare.py`, then `uv run rehearse.py`. With our first solution it looks like this now:', 'Chạy `uv run prepare.py` trước, rồi `uv run rehearse.py`. Với lời giải thứ nhất của chúng tôi thì bây giờ nó ra thế này:'),
    phaiRa(RA_PHO),
    p('“Now”, for on the first attempt it said `ALL AT ONCE`. This solution had 70 points and all words flowed, as long as nobody stood in between. It builds its stream with `StreamingResponse`, and the header `X-Accel-Buffering: no` was missing; so the gate collected all of it and handed it over at the end (Lesson 10.4). One line of code, found in one second by the rehearsal and not at all by the marker.', '“Bây giờ”, vì lần thử đầu tiên nó ghi `ALL AT ONCE`, tức là tới cùng một lúc. Lời giải này đủ 70 điểm và từng từ đều chảy, chừng nào chưa có ai đứng giữa. Nó dựng dòng chảy bằng `StreamingResponse` và thiếu header `X-Accel-Buffering: no`, nên cánh cổng gom hết lại rồi mới đưa ra (Bài 10.4). Một dòng mã, buổi diễn tập tìm ra trong một giây, còn bộ chấm thì không hề thấy.'),
    h('2. On the real server', '2. Trên máy chủ thật'),
    ol(['**The box:** the `Dockerfile` of Lesson 10.2, unchanged. Your folder has more files now, and the marker does not belong into it: `.dockerignore`.', '**Cái hộp:** `Dockerfile` của Bài 10.2, giữ nguyên. Thư mục của bạn giờ có nhiều tệp hơn, và bộ chấm không thuộc về cái hộp đó: `.dockerignore`.'],
      ['**The order:** database healthy, then `prepare.py` once as a step of its own, then the application, then the gate. In Compose this is one more service with the same image:', '**Thứ tự:** cơ sở dữ liệu khoẻ, rồi `prepare.py` một lần như một bước riêng, rồi ứng dụng, rồi cánh cổng. Trong Compose thì đó là thêm một dịch vụ dùng cùng ảnh:']),
    ma('yaml', `
  prepare:
    build: .
    command: ["python", "prepare.py"]
    environment: &chat
      CHAT_DB: postgresql://tradon:\${DB_PASSWORD:?missing}@db:5432/tradon
      CHAT_KEY: \${CHAT_KEY:?missing}
      CHAT_MODEL: \${CHAT_MODEL:?missing}
    depends_on:
      db: { condition: service_healthy }

  api:
    build: .
    command: ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000",
              "--timeout-graceful-shutdown", "8"]
    environment: *chat
    depends_on:
      prepare: { condition: service_completed_successfully }
`, 'compose.yaml'),
    o('**Not run here.** This is an addition to the `compose.yaml` of Lesson 10.4, checked against the documentation of Compose on 30/12/2026; on this machine no Docker is running. After your first real start the proof is `uv run smoke.py https://your-address name password`, and after that a real password for every account: `pretend-C01` belongs to the rehearsal.', '**Chưa chạy ở đây.** Đây là phần thêm vào `compose.yaml` của Bài 10.4, đã đối chiếu với tài liệu của Compose ngày 30/12/2026; máy này không có Docker đang chạy. Sau lần bật thật đầu tiên, bằng chứng là `uv run smoke.py https://địa-chỉ-của-bạn tên mật-khẩu`, và sau đó mỗi tài khoản một mật khẩu thật: `pretend-C01` là đồ của buổi diễn tập.', 'warn'),
    h('3. Why one process, and what comes after', '3. Vì sao một tiến trình, và sau đó thì sao'),
    p('The words of the last half second live in the memory of the process that writes. With `--workers 2`, every second listener lands with the neighbour, who does not know this answer. That is a decision, not a mistake, as long as you can say it. One process holds hundreds of waiting listeners, since they cost almost nothing (Lesson 1.6). When it is no longer enough:', 'Các từ của nửa giây gần nhất nằm trong bộ nhớ của tiến trình đang viết. Có `--workers 2` thì cứ hai người nghe lại có một người rơi sang nhà hàng xóm, nơi chẳng biết gì về câu trả lời này. Đó là một quyết định, không phải một lỗi, miễn là bạn nói ra được. Một tiến trình giữ được hàng trăm người nghe đang chờ, vì họ gần như không tốn gì (Bài 1.6). Khi nào nó không đủ nữa:'),
    bang([['Step', 'Bước'], ['What changes', 'Đổi gì'], ['What it costs', 'Giá phải trả']],
      [['1. today', '1. hôm nay'], ['one process, words in memory, saved twice a second', 'một tiến trình, từ nằm trong bộ nhớ, mỗi giây lưu hai lần'], ['a restart breaks off running answers', 'khởi động lại thì các câu đang viết bị đứt']],
      ['2.', ['the words go into a Redis stream; every process can read there (`XREAD`)', 'từ đi vào một stream của Redis; tiến trình nào cũng đọc được ở đó (`XREAD`)'], ['one more program that can fail (Lesson 8.6)', 'thêm một chương trình có thể hỏng (Bài 8.6)']],
      ['3.', ['the writer moves into a worker of its own, with the queue from Chapter 6', 'người viết dọn ra một worker riêng, dùng hàng đợi của Chương 6'], ['a restart of the API disturbs nobody; two things to operate', 'khởi động lại API không phiền ai; phải trông hai thứ']]),
    p('And the tidying at the start changes with it: from step 2 on it may only touch answers whose writer has given no sign of life for a while (the lease from Lesson 6.4).', 'Việc dọn dẹp lúc khởi động cũng đổi theo: từ bước 2 trở đi, nó chỉ được đụng vào câu trả lời mà người viết đã im hơi lặng tiếng một lúc (thời hạn thuê ở Bài 6.4).'),
    h('4. What you can do now', '4. Giờ bạn làm được những gì'),
    p('Go through the list without looking anything up. Where you hesitate, there is the lesson:', 'Đi hết danh sách mà không tra gì cả. Chỗ nào ngập ngừng thì có bài ở bên cạnh:'),
    bang([['I can …', 'Tôi làm được …'], ['Lesson', 'Bài']],
      [['say why a `time.sleep` in `async def` stops everybody', 'nói được vì sao một `time.sleep` trong `async def` làm mọi người đứng lại'], '1.6'],
      [['use different forms for what comes in and what goes out', 'dùng tờ khai khác nhau cho thứ đi vào và thứ đi ra'], '2.3'],
      [['hand out a database session and get it back, also after an error', 'phát ra một phiên làm việc với cơ sở dữ liệu và lấy lại được, kể cả khi lỗi'], '3.3'],
      [['find an N+1 and change a table without losing data', 'tìm ra N+1, và đổi bảng mà không mất dữ liệu'], '4.3, 4.5'],
      [['say who may see what, in one place, and test it as a matrix', 'nói ai được xem gì, ở đúng một chỗ, và test nó như một bảng'], '5.5'],
      [['get a job done although a process dies in the middle', 'làm xong một việc dù tiến trình chết giữa chừng'], '6.4'],
      [['continue a stream after the lift', 'chảy tiếp sau khi ra khỏi thang máy'], '7.6'],
      [['cache something and say what happens when the cache is dead', 'cất tạm một thứ, và nói được cache chết thì sao'], '8.6'],
      [['write tests that turn red for the right reason', 'viết test đỏ lên vì đúng lý do'], '9.1'],
      [['change the version without turning a guest away', 'đổi bản mà không từ chối khách nào'], '10.6'],
      [['build all of it together, from a contract', 'dựng tất cả cùng nhau, từ một hợp đồng'], '11.3']),
    h('5. Half a page', '5. Nửa trang giấy'),
    p('Not more; nobody reads more. The drawing from Lesson 11.1, and four paragraphs:', 'Không dài hơn; dài hơn chẳng ai đọc. Bản vẽ ở Bài 11.1, và bốn đoạn:'),
    ol(['**What it is,** in one sentence, and how one starts it: three commands.', '**Nó là gì,** trong một câu, và bật lên thế nào: ba lệnh.'],
      ['**Three decisions** with the alternative and the reason. “Words are saved every half second. After every word would be 300 writes per answer; at the end only, a restart would lose everything.”', '**Ba quyết định,** kèm cách khác và lý do. “Từ được lưu mỗi nửa giây. Lưu sau từng từ là 300 lần ghi mỗi câu trả lời; chỉ lưu lúc cuối thì khởi động lại là mất sạch.”'],
      ['**What it cannot do.** One process; no limit for how many answers one person starts at once.', '**Nó không làm được gì.** Một tiến trình; chưa chặn một người bật bao nhiêu câu trả lời cùng lúc.'],
      ['**What you would attack first** if it belonged to somebody else. In Chapter 12 somebody does exactly that.', '**Bạn sẽ tấn công chỗ nào trước** nếu nó là của người khác. Ở Chương 12 sẽ có người làm đúng việc đó.']),
    h('6. In your CV, and across the table', '6. Trong CV, và khi ngồi đối diện'),
    p('Today every interviewer assumes that an AI was involved. The question is not whether, but whether you know which part, and whether you understand all of it. So say it yourself, before you are asked, and be exact:', 'Ngày nay người phỏng vấn nào cũng mặc định là có AI tham gia. Câu hỏi không phải là có hay không, mà là bạn có biết phần nào, và bạn có hiểu hết không. Vậy hãy tự nói ra trước khi bị hỏi, và nói cho chính xác:'),
    bang([['Weak', 'Yếu'], ['Good, if it is true', 'Tốt, nếu đúng là thế']],
      [['“AI chat platform, enterprise grade, FastAPI, highly scalable”', '“Nền tảng chat AI cấp doanh nghiệp, FastAPI, mở rộng cực tốt”'], ['“Chat API (FastAPI, PostgreSQL): answers stream word by word and survive a lost connection and a restart. Learning project; contract and acceptance tests were given, design, code and own tests are mine.”', '“API chat (FastAPI, PostgreSQL): câu trả lời chảy từng từ, sống qua đứt mạng và khởi động lại. Dự án học tập; hợp đồng và bộ test nghiệm thu là đề cho sẵn, thiết kế, mã và test riêng là của tôi.”']],
      [['“handles 10,000 users”', '“phục vụ được 10.000 người dùng”'], ['“30 listeners on one answer, one call to the model, measured on my laptop”', '“30 người cùng nghe một câu trả lời, một lần gọi mô hình, đo trên laptop của tôi”']],
      [['(silence about the AI)', '(im lặng về chuyện AI)'], ['“I let Claude write the first draft of the paging query and of the README. It suggested `OFFSET`; I replaced it, and here is the test that shows why.”', '“Tôi nhờ Claude viết nháp câu truy vấn chia trang và README. Nó gợi ý `OFFSET`; tôi đã thay, và đây là bài test cho thấy vì sao.”']]),
    p('So that you can say this at the end, keep a list from the first evening, one line each: what I asked, what I took, what I changed, how I checked it. And one rule: a line that you cannot explain does not go into the project, no matter who wrote it.', 'Để cuối cùng nói được như vậy, hãy ghi một danh sách ngay từ buổi tối đầu tiên, mỗi lần một dòng: tôi hỏi gì, tôi lấy gì, tôi sửa gì, tôi kiểm bằng cách nào. Và một luật: dòng mã nào bạn không giải thích được thì không vào dự án, bất kể ai viết ra nó.'),
    p('The story takes three minutes and has the shape of a day at work: the problem (“answers vanished when the lift door closed”), your decision, what went wrong, how you noticed, what you know now. These questions come afterwards:', 'Câu chuyện dài ba phút và có hình dáng của một ngày đi làm: vấn đề (“câu trả lời biến mất khi cửa thang máy đóng lại”), quyết định của bạn, chỗ bị hỏng, bạn nhận ra bằng cách nào, giờ bạn biết gì. Sau đó sẽ là những câu hỏi này:'),
    ul(['What happens if two people click “Send” at the same moment? And how do you know?', 'Chuyện gì xảy ra nếu hai người bấm “Gửi” cùng một lúc? Và làm sao bạn biết?'],
      ['The server is restarted while ten answers are being written. Tell me what each of the ten customers sees.', 'Máy chủ khởi động lại lúc mười câu trả lời đang được viết. Kể xem mười khách thấy gì.'],
      ['Why not WebSocket? (Lesson 7.5)', 'Sao không dùng WebSocket? (Bài 7.5)'],
      ['You need a second server. What breaks first?', 'Bạn cần máy chủ thứ hai. Cái gì hỏng trước?'],
      ['Which part did the AI write, and where was it wrong?', 'Phần nào AI viết, và nó sai ở đâu?']),
    bay(['the project that is never shown', 'dự án không bao giờ được đem khoe'], '“Only the login page still, and dark mode, then I will publish it.” Three months later the application is still sitting on the laptop, and you have forgotten why you did what. Fix the day now. Whoever shows 60 points with an honest list of what is missing makes a better impression than whoever talks about 100 points.', '“Còn trang đăng nhập với chế độ tối nữa thôi, rồi mình đăng.” Ba tháng sau ứng dụng vẫn nằm trong laptop, và bạn đã quên vì sao mình làm thế. Hãy chốt ngày ngay bây giờ. Người đưa ra 60 điểm kèm một danh sách thật thà những gì còn thiếu gây ấn tượng tốt hơn người chỉ kể về 100 điểm.'),
    kexau('Your CV has a link to the running demo. He is the first to click, long before any company. The README says `C01 / pretend-C01`, so that people can try it. He writes a small program that chats all night with your key at the real model. In the history of the repository he finds the key itself, “removed” in the third commit. And in your screenshot of the terminal one can read the address of the database.\nDefence: the demo speaks with the pretend model, not with the paid one; or it has a daily limit for everybody together that you can afford to lose. Guest accounts are created anew each night. A key that was ever in a commit counts as stolen: change it, do not delete it. And look at every screenshot once with his eyes before it goes out.', 'CV của bạn có đường dẫn tới bản chạy thử. Hắn là người đầu tiên bấm vào, trước mọi công ty rất lâu. README ghi `C01 / pretend-C01` để ai cũng thử được. Hắn viết một chương trình nhỏ trò chuyện suốt đêm với mô hình thật bằng khoá của bạn. Trong lịch sử kho mã, hắn tìm thấy chính cái khoá, đã “xoá” ở commit thứ ba. Và trong ảnh chụp cửa sổ lệnh của bạn, đọc được cả địa chỉ cơ sở dữ liệu.\nCách phòng: bản chạy thử nói chuyện với mô hình giả, không phải mô hình trả tiền; hoặc có hạn mức ngày cho tất cả mọi người cộng lại, ở mức bạn mất được. Tài khoản khách được tạo mới mỗi đêm. Khoá nào từng nằm trong một commit thì coi như đã mất: hãy đổi khoá, đừng chỉ xoá. Và trước khi đưa ảnh nào ra ngoài, nhìn nó một lần bằng mắt của hắn.'),
  ],
  lab: { phut: 240, viec: [
    ['Run `rehearse.py` with your project. Does it say `one by one`?', 'Chạy `rehearse.py` với dự án của bạn. Nó có ghi `one by one` không?'],
    ['Write the `README` (three commands) and the half page. Give both to somebody who does not know the course, and watch in silence how they start it.', 'Viết `README` (ba lệnh) và nửa trang giấy. Đưa cả hai cho một người không biết khoá này, rồi im lặng nhìn họ bật nó lên.'],
    ['Record yourself for three minutes telling the story, once in Vietnamese and once in English. Listen to it. Which sentence would you not believe?', 'Quay mình kể câu chuyện trong ba phút, một lần tiếng Việt, một lần tiếng Anh. Nghe lại. Câu nào chính bạn cũng không tin?'],
    ['Write the two lines for the CV and the list of what an AI has done.', 'Viết hai dòng cho CV và danh sách những gì AI đã làm.'],
  ], dat: ['somebody else has started your project without asking you, and you have answered the five questions aloud.', 'có người khác bật được dự án của bạn mà không phải hỏi bạn, và bạn đã trả lời thành tiếng năm câu hỏi trên.'] },
  tu: [['smoke test', 'One quick walk through everything, after bringing it out.', 'Một vòng đi nhanh qua mọi thứ, ngay sau khi đưa lên.', 'thử khói'], ['trade-off', 'What you give up for what you get.', 'Thứ bạn chịu bỏ để được thứ khác.', 'đánh đổi'], ['acceptance', 'The moment when somebody else says: it does what was agreed.', 'Lúc một người khác nói: nó làm đúng điều đã hẹn.', 'nghiệm thu']],
  chot: [['Rehearse with everything that stands in between.', 'Diễn tập với đủ những thứ đứng ở giữa.'], ['A limit that you can name is a decision.', 'Giới hạn mà bạn gọi được tên là một quyết định.'], ['Say what was yours, what was given, and what the AI did.', 'Nói rõ phần nào của mình, phần nào là đề cho, phần nào AI làm.']],
  nguon: [['Compose: startup order', ['`service_completed_successfully` for steps that run once.', '`service_completed_successfully` cho các bước chỉ chạy một lần.'], 'https://docs.docker.com/compose/how-tos/startup-order/']],
  lien: [[['LLM Apps', 'LLM Apps'], ['The next step: a real model behind the same contract.', 'Bước tiếp theo: một mô hình thật phía sau cùng hợp đồng này.'], '/courses/llm-apps'], [['API Design 12.4', 'API Design 12.4'], ['The checklist for an API before it goes out.', 'Checklist cho một API trước khi đưa ra ngoài.'], '/courses/api-design/learn?lessonSlug=api-12-4-tong-ket']],
});

export default [B3, B4];
