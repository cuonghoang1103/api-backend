/** Chương 1: vòng lặp tự viết, trạng thái, phanh, và ba thư viện làm cùng việc. Xem _KE-HOACH.md. */
import { that, bai, h, p, ul, ol, bang, bay, kexau, o, dong, hinh, ma, chay, lay, quiz } from './_chung.mjs';
import MA from './_ma.mjs';

const VIEC6 = 'Khách SM-1006 đòi hoàn cước vì giao trễ. Làm theo quy định giúp anh.';
const NOI = ['world.py', 'tools.py', 'turns.py', 'wire.py', 'claude.py'];
const NEN = [...NOI, 'gpt.py', 'model.py', 'claim.py', 'loop.py'];
const PHANH = [...NEN, 'agent.py'];
/** Số đo của 1-2-can dùng lại trong mã của 1-2-doan. Lần chạy đầu chưa có thì tạm 1; chạy _chay.mjs hai lượt. */
const can = (cot, luot) => Number(lay('1-2-can', new RegExp(`^ +${luot}${' +\\d+'.repeat(cot)} +(\\d+)`, 'm'))) || 1;
const CO_DINH = can(0, 1); const THEM = Math.round((can(1, 6) - can(1, 1)) / 5);

const B1 = bai({
  so: '1.1', slug: 'agt-1-1-tu-viet-loop', ten: ['Write a minimal agent loop yourself', 'Tự viết một vòng lặp agent tối giản'],
  h2: ['Translate at the edge, loop in the middle', 'Dịch ở rìa, lặp ở giữa'],
  moTa: 'Nhìn tận mắt hai kiểu API gọi tool của Claude và GPT; thống nhất ba từ của riêng ta rồi viết hai người phiên dịch nhỏ, chạy thử được sau từng bước; viết vòng lặp chưa tới hai mươi dòng trong loop.py; chạy hết việc hoàn cước qua máy phát lại bằng cả hai kiểu; vì sao phải gửi trả nguyên văn lượt của mô hình; và lỗi hay gặp nhất: một lời gọi không có kết quả.',
  lead: ['In Lesson 0.1 you were the model, then twelve lines of rules were. Today the chair is for a real language model, and it sits on the other side of an HTTP request. The loop stays small. The work is in saying the same thing to two providers who want to hear it differently.', 'Ở Bài 0.1 bạn đóng vai mô hình, rồi tới mười hai dòng luật. Hôm nay cái ghế dành cho mô hình ngôn ngữ thật, và nó ngồi ở đầu bên kia một yêu cầu HTTP. Vòng lặp vẫn nhỏ. Phần việc nằm ở chỗ nói cùng một điều với hai nhà cung cấp, mà mỗi bên muốn nghe một kiểu.'],
  khoi: [
    h('1. The same wish, twice', '1. Cùng một ý muốn, hai cách nói'),
    p('We ask both APIs the same question and offer one tool. (The answers come from a script, Lesson 0.3; the form is what matters here.)', 'Ta hỏi cả hai API cùng một câu và đưa ra một tool. (Câu trả lời lấy từ kịch bản, Bài 0.3; ở đây ta xem hình dạng của nó.)'),
    chay({ id: '1-1-hai-kieu', phat: true, co: ['world.py', 'tools.py'], tep: { 'two_ways.py': `
import json

import httpx

from tools import TOOLS

URL = "http://127.0.0.1:8750"
tool = TOOLS[0]
asked = [{"role": "user", "content": "Khách SM-1006 đòi hoàn cước."}]

claude = httpx.post(f"{URL}/v1/messages", json={
    "model": "script-refund", "max_tokens": 500, "messages": asked,
    "tools": [{"name": tool.name, "description": tool.description,
               "input_schema": tool.schema}],
}).json()
print("CLAUDE", claude["stop_reason"])
print(json.dumps(claude["content"], indent=1))

gpt = httpx.post(f"{URL}/v1/chat/completions", json={
    "model": "gpt-script-refund", "messages": asked,
    "tools": [{"type": "function", "function": {
        "name": tool.name, "description": tool.description,
        "parameters": tool.schema}}],
}).json()
choice = gpt["choices"][0]
print("GPT", choice["finish_reason"])
print(json.dumps(choice["message"], indent=1))
` }, lenh: 'uv run two_ways.py' }),
    bang([['The same thing', 'Cùng một thứ'], ['Claude, Messages API', 'Claude, Messages API'], ['GPT, Chat Completions', 'GPT, Chat Completions']],
      [['the arguments', 'tham số'], ['an object', 'một object'], ['**text** that should be JSON, and may be broken', '**một chuỗi chữ** đáng lẽ là JSON, và có thể hỏng']],
      [['text and calls', 'chữ và lời gọi'], ['blocks in one list, in order', 'các khối trong một danh sách, có thứ tự'], ['two separate fields', 'hai trường riêng']],
      [['the results go back as', 'kết quả gửi lại dưới dạng'], ['**one** user message with a block for each result', '**một** tin của user, mỗi kết quả một khối'], ['one message with role `tool` for each result', 'mỗi kết quả một tin có role `tool`']],
      [['“the tool has failed”', '“tool bị lỗi”'], ['`is_error: true`', '`is_error: true`'], ['only the text says so', 'chỉ có chữ nói ra']],
      [['the instructions', 'lời dặn chung'], ['field `system`', 'trường `system`'], ['first message, role `system`', 'tin đầu tiên, role `system`']]),
    p('(As of 24 December 2026. OpenAI’s newer Responses API has a third form, and the largest GPT models offer tools only there. Chat Completions is still what most other providers copy.)', '(Tính tới ngày 24/12/2026. Responses API mới hơn của OpenAI là kiểu thứ ba, và các mô hình GPT lớn nhất chỉ cho dùng tool ở đó. Chat Completions vẫn là kiểu mà đa số nhà cung cấp khác chép theo.)'),
    h('2. Three words of our own', '2. Ba từ của riêng ta'),
    p('If every lesson had to know this table, we would write everything twice. So we first agree on our own words, and translate only at the edge of the program. The model wants a `Call`. We answer with a `Result`. Everything it says at once is a `Turn`.', 'Nếu bài nào cũng phải biết cái bảng này thì thứ gì ta cũng viết hai lần. Vì vậy trước hết ta thống nhất từ của riêng mình, và chỉ dịch ở rìa chương trình. Mô hình muốn một `Call`. Ta trả lại một `Result`. Tất cả những gì nó nói trong một lần là một `Turn`.'),
    ma('python', MA['turns.py'].ma, 'turns.py'),
    p('And one small file that sends something and complains in a way that a person can read. Providers do not only answer with errors of their own; now and then a page of some proxy comes back that is not JSON at all.', 'Và một tệp nhỏ lo việc gửi đi, có lỗi thì báo bằng lời người đọc được. Không phải lúc nào nhà cung cấp cũng trả lỗi theo mẫu của họ; thỉnh thoảng thứ quay về là trang báo lỗi của một proxy, chẳng phải JSON.'),
    ma('python', MA['wire.py'].ma, 'wire.py'),
    h('3. The translator for Claude', '3. Người phiên dịch cho Claude'),
    p('Read it from top to bottom as three steps: our history becomes `messages`, the request goes out, the answer becomes a `Turn`.', 'Đọc từ trên xuống thành ba bước: lịch sử của ta thành `messages`, yêu cầu gửi đi, câu trả lời thành một `Turn`.'),
    ma('python', MA['claude.py'].ma, 'claude.py'),
    chay({ id: '1-1-mot-luot', phat: true, co: NOI, tep: { 'one_turn.py': `
from claude import ask_claude
from tools import TOOLS
from turns import Result

history = ["Khách SM-1006 đòi hoàn cước."]
turn = ask_claude("script-refund", "Bạn làm ca đêm.", history, TOOLS)
print("it wants:", turn.calls)

history += [turn, [Result(turn.calls[0], "trễ 2 ngày, cước 18.000")]]
turn = ask_claude("script-refund", "Bạn làm ca đêm.", history, TOOLS)
print("it wants:", turn.calls)
` }, lenh: 'uv run one_turn.py' }),
    p('Look at `raw`: the turn of the model goes back **exactly as it came**. Rebuilding it from our own classes would lose what we did not understand, for example the order of the blocks or a signed block of thinking.', 'Để ý `raw`: lượt của mô hình được gửi trả **đúng y như lúc nhận**. Tự dựng lại từ các lớp của ta sẽ làm mất những gì ta không hiểu, ví dụ thứ tự các khối hay một khối suy nghĩ có chữ ký.'),
    h('4. The translator for GPT', '4. Người phiên dịch cho GPT'),
    p('The same three steps. Two lines are new. `reasoning_effort` is a rule of this API: according to the [page of the model](https://developers.openai.com/api/docs/models/gpt-6-luna), Chat Completions accepts tools only if thinking beforehand is switched off. And `arguments`: broken JSON does not crash the program; it becomes an argument with a strange name, `call` refuses it, and the model gets to read why.', 'Vẫn ba bước đó. Có hai chỗ mới. `reasoning_effort` là luật của API này: theo [trang của mô hình](https://developers.openai.com/api/docs/models/gpt-6-luna), Chat Completions chỉ nhận tool khi tắt phần suy nghĩ trước. Và `arguments`: JSON hỏng không làm chương trình chết; nó thành một tham số có tên lạ, `call` từ chối, và mô hình được đọc vì sao.'),
    ma('python', MA['gpt.py'].ma, 'gpt.py'),
    p('Try it: in `one_turn.py` import `ask_gpt` from `gpt` and use the name `gpt-script-refund`. The two lines of output stay the same. That was the purpose. Now the door that chooses:', 'Thử ngay: trong `one_turn.py`, import `ask_gpt` từ `gpt` và dùng tên `gpt-script-refund`. Hai dòng kết quả vẫn như cũ. Mục đích là vậy. Giờ tới cánh cửa để chọn:'),
    ma('python', MA['model.py'].ma, 'model.py'),
    chay({ id: '1-1-hai-ben', phat: true, co: [...NOI, 'gpt.py', 'model.py'], tep: { 'both.py': `
from model import ask
from tools import TOOLS

for name in ("script-refund", "gpt-script-refund"):
    turn = ask("Bạn làm ca đêm.", ["Khách SM-1006 đòi hoàn cước."], TOOLS, name)
    print(name, turn.calls)
` }, lenh: 'uv run both.py' }),
    h('5. The loop', '5. Vòng lặp'),
    ma('python', MA['loop.py'].ma, 'loop.py'),
    chay({ id: '1-1-chay', phat: true, co: NEN, lenh: [`AGENT_MODEL=script-refund uv run loop.py "${VIEC6}"`, `AGENT_MODEL=gpt-script-refund uv run loop.py "${VIEC6}"`], win: ['$env:AGENT_MODEL = "script-refund"', `uv run loop.py "${VIEC6}"`, '$env:AGENT_MODEL = "gpt-script-refund"', `uv run loop.py "${VIEC6}"`] }),
    p('The last line of each run is the report for the machine from Lesson 0.3; `FORM` in the instructions asks for it. Read `run` once more: ask, write down the turn, no calls means finished, otherwise use the tools and write down the results. That is an agent. Everything that you will add in this course goes around these lines, not into the idea.', 'Dòng cuối của mỗi lượt là bản báo cáo cho máy ở Bài 0.3; `FORM` trong lời dặn yêu cầu nó. Đọc lại `run` một lần nữa: hỏi, ghi lại lượt vừa nói, không gọi gì nghĩa là xong, có gọi thì dùng tool rồi ghi lại kết quả. Đó là một agent. Mọi thứ bạn thêm vào trong khoá này nằm quanh mấy dòng đó, không thay đổi ý tưởng.'),
p('Both runs above follow a script that we wrote. Now real models on the same job. We did not use this very loop for it: the runs were made in Claude Code, a finished program with a loop of its own, in which we had switched off all built-in tools; it was given our instructions and our eight tools (how such a program gets foreign tools is the subject of Chapter 3).', 'Hai lượt chạy ở trên đi theo kịch bản do chúng tôi viết. Giờ tới mô hình thật với cùng việc đó. Chúng tôi không dùng chính vòng lặp này: các lượt được chạy trong Claude Code, một chương trình làm sẵn có vòng lặp riêng, đã tắt hết công cụ có sẵn; nó nhận lời dặn của ta và tám tool của ta (một chương trình như vậy nhận tool lạ bằng cách nào là chuyện của Chương 3).'),
    that({ task: 'T33', model: 'haiku' }),
    that({ task: 'T33', model: 'sonnet' }),
    p('The same three steps as the script, in another order: rules and parcel are asked for **in one turn**, because neither needs the other. Nobody has told the models what “half of the fee” is in this case; 9,000 came out of 18,000. And neither of them claims that the money has been paid. On our 36 practice jobs, three times each, that is what it looked like almost always. Chapter 7 has the numbers, and also the few times when it went wrong.', 'Vẫn ba bước như kịch bản, nhưng thứ tự khác: quy định và đơn hàng được hỏi **trong cùng một lượt**, vì hai thứ không cần nhau. Không ai bảo hai mô hình “nửa cước” ở đây là bao nhiêu; con số 9.000 ra từ 18.000. Và không mô hình nào nói là tiền đã trả. Với 36 việc tập, mỗi việc ba lần, gần như lần nào cũng trông như vậy. Chương 7 có con số, và có cả vài lần hỏng.'),
    h('6. The mistake everybody makes once', '6. Lỗi ai cũng mắc một lần'),
    chay({ id: '1-1-thieu-ket-qua', phat: true, co: NEN, tep: { 'forgot.py': `
from loop import SYSTEM
from model import ask
from tools import TOOLS

history = ["Khách SM-1006 đòi hoàn cước."]
turn = ask(SYSTEM, history, TOOLS, "script-refund")
history.append(turn)
print("it wants:", turn.calls[0].name)

history.append("Nhanh lên giúp anh với!")
try:
    ask(SYSTEM, history, TOOLS, "script-refund")
except RuntimeError as e:
    print(e)
` }, lenh: 'uv run forgot.py' }),
    p('Every call needs its result, right after the turn in which it stands, before anybody says anything else. Real providers refuse this as well (status 400, in their own words); our playback machine does it so that you notice here and not on the first evening with customers. It happens when a user types in between, when a tool crashes and nobody writes a result, and when somebody shortens the history (Lesson 1.2). A failed tool also has a result: the text of the error.', 'Lời gọi nào cũng cần kết quả của nó, ngay sau lượt chứa nó, trước khi có ai nói thêm điều gì. Nhà cung cấp thật cũng từ chối (mã 400, theo lời lẽ riêng của họ); máy phát lại làm theo để bạn vấp ở đây chứ không phải vào tối đầu tiên có khách. Lỗi này xảy ra khi người dùng gõ chen vào giữa, khi tool chết mà không ai ghi kết quả, và khi có người cắt ngắn lịch sử (Bài 1.2). Tool hỏng thì cũng có kết quả: chính là lời báo lỗi.'),
    bay(['one message for each result, with Claude', 'mỗi kết quả một tin, với Claude'], 'A model may ask for three tools in one turn. For Claude all three results belong into **one** user message, and no text before them; `ask_claude` does it by building one list. Three separate messages do not crash, which makes it worse: according to the [documentation](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use), the model then asks for several tools at once less often, and your agent quietly needs more rounds.', 'Mô hình có thể gọi ba tool trong một lượt. Với Claude, cả ba kết quả phải nằm trong **một** tin của user, và không có chữ nào đứng trước; `ask_claude` làm vậy bằng cách dựng một danh sách. Gửi ba tin riêng thì không chết, và vậy mới dở: theo [tài liệu](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use), mô hình sẽ ít gọi nhiều tool cùng lúc hơn, và agent của bạn lặng lẽ tốn thêm lượt.'),
    kexau('The name of the tool is text that a model has written, and the model has read text of strangers. A short solution that you can find on the Internet is `getattr(tools, name)(**arguments)`. With it, `open_night`, or anything else that this file happens to import, is suddenly a tool.\nDefence: `call` looks the name up in **our list** and checks the arguments before the function runs. What is not in the list does not exist. How to write such checks one by one was the subject of [LLM Apps 5.3](/courses/llm-apps/learn?lessonSlug=llm-5-3-thuc-thi-tool).', 'Tên tool là chữ do mô hình viết ra, mà mô hình thì đã đọc chữ của người lạ. Trên mạng có một lời giải ngắn gọn: `getattr(tools, name)(**arguments)`. Dùng nó thì `open_night`, hay bất cứ thứ gì tệp này lỡ import, bỗng thành một tool.\nCách phòng: `call` tra tên trong **danh sách của ta** và kiểm tham số trước khi hàm chạy. Không có trong danh sách thì coi như không tồn tại. Viết từng phép kiểm như vậy ra sao đã có ở [LLM Apps 5.3](/courses/llm-apps/learn?lessonSlug=llm-5-3-thuc-thi-tool).'),
  ],
  lab: { phut: 35, viec: [
    ['Write `loop(job, ask, do, most)` without looking. `ask(history)` returns a pair `(text, calls)`; `calls` is a list of `(name, arguments)`. `do(name, arguments)` returns a text or raises `ValueError`.', 'Tự viết `loop(job, ask, do, most)` mà không nhìn lại bài. `ask(history)` trả một cặp `(text, calls)`; `calls` là danh sách `(name, arguments)`. `do(name, arguments)` trả một chuỗi hoặc ném `ValueError`.'],
    ['`history` begins as `[("user", job)]`. After each turn append `("model", text, calls)`; if there were calls, append `("results", [...])` with one text for each call, in the same order. An error becomes the text `Error: …`.', '`history` bắt đầu là `[("user", job)]`. Sau mỗi lượt thêm `("model", text, calls)`; nếu có lời gọi thì thêm `("results", [...])` với mỗi lời gọi một chuỗi, đúng thứ tự. Lỗi thì thành chuỗi `Error: …`.'],
    ['Return `(text, history)` when there are no calls. After `most` turns without an end return `("stopped", history)`.', 'Hết lời gọi thì trả `(text, history)`. Sau `most` lượt vẫn chưa xong thì trả `("stopped", history)`.'],
  ], dat: ['your function gives the output below; it needs no Internet and no playback machine.', 'hàm của bạn ra đúng kết quả bên dưới; không cần Internet, không cần máy phát lại.'],
  giai: [chay({ id: '1-1-lab', tep: { 'my_loop.py': `
def loop(job, ask, do, most):
    history = [("user", job)]
    for _ in range(most):
        text, calls = ask(history)
        history.append(("model", text, calls))
        if not calls:
            return text, history
        results = []
        for name, arguments in calls:
            try:
                results.append(do(name, arguments))
            except ValueError as e:
                results.append(f"Error: {e}")
        history.append(("results", results))
    return "stopped", history


#---
def do(name, arguments):
    if name != "weigh":
        raise ValueError(f"no tool {name}")
    return f"{arguments['kg']} kg"


def polite(history):
    if len(history) == 1:
        return "", [("weigh", {"kg": 3}), ("wiegh", {"kg": 4})]
    return f"seen: {history[-1][1]}", []


def endless(history):
    return "one more", [("weigh", {"kg": 1})]


answer, history = loop("How heavy?", polite, do, 5)
print(answer)
print([item[0] for item in history])
answer, history = loop("How heavy?", endless, do, 3)
print(answer, len(history))
` }, lenh: 'uv run my_loop.py' })] },
  tu: [['turn', 'Everything the model says at once: text, calls, or both.', 'Tất cả những gì mô hình nói trong một lần: chữ, lời gọi, hoặc cả hai.', 'lượt'], ['stop reason', 'Why the model has stopped writing: finished, wants a tool, or cut off.', 'Vì sao mô hình ngừng viết: xong, muốn dùng tool, hay bị cắt.', 'lý do dừng'], ['adapter', 'A thin file that hides the differences between two outside partners.', 'Một tệp mỏng che đi sự khác nhau giữa hai đối tác bên ngoài.', 'lớp chuyển đổi']],
  chot: [['The loop: ask, note, use the tools, note, again.', 'Vòng lặp: hỏi, ghi lại, dùng tool, ghi lại, làm tiếp.'], ['The differences between providers stay at the edge.', 'Khác biệt giữa các nhà cung cấp nằm ở rìa chương trình.'], ['Send the turn back as it came, and give every call a result.', 'Gửi trả lượt của mô hình y như lúc nhận, và lời gọi nào cũng phải có kết quả.']],
  nguon: [['Anthropic: how tool use works', ['The form of calls and results.', 'Hình dạng của lời gọi và kết quả.'], 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works']],
  lien: [[['LLM Apps 5.2', 'LLM Apps 5.2'], ['How to describe a tool with a schema.', 'Mô tả một tool bằng schema ra sao.'], '/courses/llm-apps/learn?lessonSlug=llm-5-2-dinh-nghia-tool'], [['Python 8.2', 'Python 8.2'], ['Timeouts and trying again, for the one line that calls the network.', 'Chờ quá giờ và thử lại, cho đúng cái dòng gọi ra mạng.'], '/courses/python/learn?lessonSlug=py-8-2-loi-http']],
});

const B2 = bai({
  so: '1.2', slug: 'agt-1-2-trang-thai', ten: ['State from round to round', 'Quản lý trạng thái qua các vòng lặp'],
  h2: ['The model forgets everything, every time', 'Mô hình quên sạch, lần nào cũng vậy'],
  moTa: 'Mô hình không nhớ gì giữa hai lần gọi, nên mỗi lượt gửi lại toàn bộ lịch sử; đo bằng byte xem yêu cầu phình ra sao và vì sao tổng tăng nhanh hơn số lượt; trạng thái nằm ở hai chỗ: lịch sử và thế giới; lưu lại giữa chừng rồi chạy tiếp ở một tiến trình khác; cắt lịch sử mà không làm rách cặp lời gọi và kết quả.',
  lead: ['Between two rounds the model remembers nothing. It is like a colleague who is replaced by somebody new after every sentence, and who gets the whole file to read each time. That is why the file, the history, is the most important thing you own. It is also the thing you pay for.', 'Giữa hai lượt, mô hình không nhớ gì cả. Nó giống một đồng nghiệp cứ nói xong một câu là được thay bằng người mới, và người mới phải đọc lại toàn bộ hồ sơ. Vì vậy tập hồ sơ đó, tức lịch sử, là thứ quan trọng nhất bạn đang giữ. Nó cũng là thứ bạn phải trả tiền.'],
  khoi: [
    h('1. Look at what is really sent', '1. Xem thật sự đã gửi đi những gì'),
    p('Stop the playback machine and start it with a file name: `uv run playback.py asked.jsonl`. Now it writes down every request. (Each start of the machine begins the file anew.) We let the clumsy script work, which needs six rounds, and weigh the requests.', 'Dừng máy phát lại rồi bật lại kèm một tên tệp: `uv run playback.py asked.jsonl`. Giờ nó chép lại mọi yêu cầu. (Mỗi lần bật máy, tệp bắt đầu lại từ đầu.) Ta cho kịch bản vụng về làm việc, nó cần sáu lượt, rồi cân từng yêu cầu.'),
    chay({ id: '1-2-can', nen: { lenh: 'python playback.py asked.jsonl', cong: 8750 }, co: [...NEN, 'playback.py'], tep: { 'weigh_requests.py': `
import json
from pathlib import Path


def size(thing: object) -> int:
    return len(json.dumps(thing, ensure_ascii=False).encode())


lines = Path("asked.jsonl").read_text("utf-8").splitlines()
asked = [json.loads(line) for line in lines]
# ⟦the last run in the file: it begins where only the job was sent|||lượt chạy cuối trong tệp: bắt đầu ở chỗ mới chỉ gửi việc cần làm⟧
begin = max(i for i, body in enumerate(asked) if len(body["messages"]) == 1)
total = 0
print("round  always the same  history  request  sent so far")
for n, body in enumerate(asked[begin:], 1):
    fixed = size(body["system"]) + size(body["tools"])
    history = size(body["messages"])
    total += fixed + history
    print(f"{n:>5}{fixed:>17}{history:>9}{fixed + history:>9}{total:>13}")
` }, lenh: [`AGENT_MODEL=script-clumsy uv run loop.py "${VIEC6}"`, 'uv run weigh_requests.py'], win: ['$env:AGENT_MODEL = "script-clumsy"', `uv run loop.py "${VIEC6}"`, 'uv run weigh_requests.py'] }),
    p('(Bytes, not tokens: bytes we can count ourselves.) Two things. **The instructions and the eight tools are sent in every round**, although nothing about them has changed. And the history only grows: the parcel that was read in round 2 is paid for again in rounds 3, 4, 5 and 6.', '(Đây là byte, chưa phải token: byte thì tự đếm được.) Có hai điều. **Lời dặn và tám cái tool được gửi lại ở mọi lượt**, dù chẳng có gì thay đổi. Và lịch sử chỉ có phình ra: đơn hàng đọc ở lượt 2 lại phải trả tiền ở lượt 3, 4, 5 và 6.'),
    p('So the total grows faster than the number of rounds. With a fixed part F and a growth of G for each round, n rounds send n·F + G·n(n−1)/2. Let us put our own numbers in:', 'Vì vậy tổng số tăng nhanh hơn số lượt. Gọi F là phần cố định, G là phần thêm vào sau mỗi lượt, thì n lượt gửi đi n·F + G·n(n−1)/2. Thử thay số của chính ta vào:'),
    chay({ id: '1-2-doan', tep: { 'forecast.py': `
FIXED = ${CO_DINH}
GROWTH = ${THEM}  # ⟦(history of round 6 - history of round 1) / 5|||(lịch sử lượt 6 - lịch sử lượt 1) / 5⟧


def sent(rounds: int) -> int:
    return rounds * FIXED + GROWTH * rounds * (rounds - 1) // 2


for rounds in (6, 12, 25, 50):
    share = 1 - rounds * FIXED / sent(rounds)
    print(f"{rounds:>3} rounds {sent(rounds):>8} bytes, history {share:.0%}")
` }, lenh: 'uv run forecast.py' }),
    p(`This is a calculation, not a measurement, and it assumes that every round adds as much as ours did on average. (For six rounds it says ${lay('1-2-doan', / 6 rounds +(\d+)/)} bytes; we have measured ${lay('1-2-can', /^ +6.* (\d+)$/m)}.) But the shape is certain: twice as many rounds cost more than twice as much. Hence the three levers of this course: fewer rounds (Chapter 2), a shorter history (Chapter 4), and paying less for the part that does not change (Chapter 9).`, `Đây là phép tính, không phải phép đo, và nó giả định lượt nào cũng thêm chừng ấy như mức trung bình của ta. (Với sáu lượt nó ra ${lay('1-2-doan', / 6 rounds +(\d+)/)} byte; số ta đo được là ${lay('1-2-can', /^ +6.* (\d+)$/m)}.) Nhưng hình dạng thì chắc chắn: gấp đôi số lượt tốn hơn gấp đôi. Từ đó có ba cái cần gạt của khoá này: bớt lượt (Chương 2), lịch sử ngắn hơn (Chương 4), và trả ít hơn cho phần không đổi (Chương 9).`),
    p('And in tokens and dollars? We have no measured bill for you, but one can calculate it: about 2.5 characters for a token, 286 tokens that Claude adds when tools are sent, 0.10 dollars for a million tokens in and 0.50 out (Haiku 5.5), 2 and 10 (Sonnet 5.6); all from the documents of the maker, read on 24 December 2026. The characters come from a real recorded run with six rounds.', 'Còn tính bằng token và đô la? Chúng tôi không có hoá đơn đo được, nhưng tính ra thì được: chừng 2,5 ký tự một token, 286 token Claude tự thêm khi có gửi tool, 0,10 đô cho một triệu token vào và 0,50 đô cho một triệu token ra (Haiku 5.5), 2 và 10 (Sonnet 5.6); tất cả lấy từ tài liệu của hãng, đọc ngày 24/12/2026. Số ký tự lấy từ một lượt chạy thật đã ghi, có sáu lượt.'),
    chay({ id: '1-2-token', co: [...NEN, 'recorded.py'], tep: { 'in_dollars.py': `
import json

from loop import SYSTEM
from recorded import runs
from tools import TOOLS

run = runs(jobs="long", task="L08", model="haiku 5.5", round=3,
           version="as in the course")[0]
tools = json.dumps([[t.name, t.description, t.schema] for t in TOOLS])
desk, paid_in, paid_out = len(SYSTEM) + len(tools) + run["job_size"], 0, 0
print("round  tokens in  tokens out")
for number, (wrote, got) in enumerate(zip(run["wrote"], run["got"]), 1):
    tokens_in, tokens_out = round(desk / 2.5) + 286, round(wrote / 2.5)
    print(f"{number:>5}{tokens_in:>11,}{tokens_out:>12}")
    paid_in, paid_out = paid_in + tokens_in, paid_out + tokens_out
    desk += wrote + got
print(f"  sum{paid_in:>11,}{paid_out:>12}")
rounds = len(run["got"])
print("\\ndollars, calculated, if the model thinks for so many tokens in each round")
print(f"{'':<11}{'0':>9}{'1,000':>9}{'3,000':>9}")
for model, dear_in, dear_out in (("haiku 5.5", 0.10, 0.50), ("sonnet 5.6", 2, 10)):
    line = f"{model:<11}"
    for think in (0, 1000, 3000):
        # ⟦thinking is paid for as output, and read again in all later rounds|||suy nghĩ tính tiền như đầu ra, và được đọc lại ở mọi lượt sau⟧
        out, again = think * rounds, think * rounds * (rounds - 1) // 2
        spent = (paid_in + again) * dear_in + (paid_out + out) * dear_out
        line += f"{spent / 1_000_000:>9.4f}"
    print(line)
` }, lenh: 'uv run in_dollars.py' }),
    p('A fifth of a cent with Haiku, almost four cents with Sonnet, and several times as much as soon as the model thinks before it answers. (These tokens are paid for as output. We do not know how many there were; 1,000 and 3,000 are assumptions.) It becomes serious through multiplication: by rounds, by jobs, by days. Chapter 9 goes on with this calculation.', 'Với Haiku là một phần năm của một xu, với Sonnet gần bốn xu, và gấp mấy lần như vậy hễ mô hình suy nghĩ trước khi trả lời. (Số token đó tính tiền như đầu ra. Chúng tôi không biết có bao nhiêu; 1.000 và 3.000 là giả định.) Nó thành chuyện lớn khi nhân lên: nhân số lượt, nhân số việc, nhân số ngày. Chương 9 tính tiếp.'),
    h('2. State lives in two places', '2. Trạng thái nằm ở hai chỗ'),
    hinh(`
  history    what has been said and seen     you may shorten it, save it,
                                             show it to somebody else
  the world  parcels, plans, messages,       it goes on without the agent;
             refunds                         a colleague changes it too
`, `
  lịch sử    những gì đã nói và đã thấy      được phép cắt bớt, lưu lại,
                                             đưa cho người khác xem
  thế giới   đơn hàng, lịch hẹn, tin nhắn,   vẫn chạy tiếp dù không có agent;
             đề nghị hoàn cước               đồng nghiệp cũng sửa nó
`),
    p('The history says “D01 has 60 kg free”. That was true three rounds ago. The world is right, the history is a memory. That is why the tools check again when something is changed (`assign_driver` looks at the free kilos itself), instead of trusting what the model has read earlier.', 'Lịch sử ghi “D01 còn chở được 60 kg”. Ba lượt trước thì đúng. Thế giới mới là đúng, lịch sử chỉ là ký ức. Vì vậy tool phải tự kiểm lại khi thay đổi điều gì (`assign_driver` tự xem số ký còn trống), không tin vào thứ mô hình đã đọc từ trước.'),
    h('3. Stop in the middle, go on somewhere else', '3. Dừng giữa chừng, chạy tiếp ở chỗ khác'),
    p('Because the model remembers nothing, a run can be put into a file and continued later, by another process, even on another computer. All it needs is the history, and a world that has stayed.', 'Vì mô hình không nhớ gì, một lượt chạy có thể cất vào tệp rồi làm tiếp lúc khác, bởi một tiến trình khác, thậm chí trên máy khác. Chỉ cần lịch sử, và một thế giới còn nguyên đó.'),
    chay({ id: '1-2-luu', phat: true, co: NEN, tep: { 'pause.py': `
import json
import sqlite3
import sys
from dataclasses import asdict
from pathlib import Path

from loop import SYSTEM, use
from model import Call, History, Result, Turn, ask
from tools import TOOLS
from world import changes, open_night

SAVED, WORLD = Path("run.json"), Path("night.db")


def save(history: History) -> None:
    def plain(item):
        if isinstance(item, str):
            return {"job": item}
        if isinstance(item, Turn):
            return {"turn": asdict(item)}
        return {"results": [asdict(result) for result in item]}

    text = json.dumps([plain(item) for item in history], ensure_ascii=False)
    SAVED.write_text(text, "utf-8")


def load() -> History:
    def full(row):
        if "job" in row:
            return row["job"]
        if "turn" in row:
            calls = [Call(**call) for call in row["turn"].pop("calls")]
            return Turn(calls=calls, **row["turn"])
        return [Result(Call(**r.pop("call")), **r) for r in row["results"]]

    return [full(row) for row in json.loads(SAVED.read_text("utf-8"))]


def go_on(history: History, db: sqlite3.Connection, rounds: int) -> str:
    for _ in range(rounds):
        turn = ask(SYSTEM, history, TOOLS, "script-refund")
        history.append(turn)
        if turn.calls:
            print("  ", *(call.name for call in turn.calls))
            history.append([use(db, call) for call in turn.calls])
        db.commit()
        save(history)
        if not turn.calls:
            return turn.text
    return "(the shift is over, the run is in the file)"


if sys.argv[1] == "start":
    WORLD.unlink(missing_ok=True)
    job = "Khách SM-1006 đòi hoàn cước vì giao trễ. Làm theo quy định giúp anh."
    print(go_on([job], open_night(str(WORLD)), rounds=2))
else:
    db = sqlite3.connect(WORLD)
    db.row_factory = sqlite3.Row
    print(go_on(load(), db, rounds=10))
    print("changed:", changes(db))
` }, lenh: ['uv run pause.py start', 'uv run pause.py again'] }),
    p('Two processes, one job. There is one weak spot, and it is worth finding: the world is written with `db.commit()`, **then** the history with `save`. If the power fails exactly in between, the refund has been requested and the history does not know it. The next process asks for it a second time. Chapter 11 closes this gap.', 'Hai tiến trình, một việc. Có một chỗ yếu, đáng để bạn tự tìm ra: thế giới được ghi bằng `db.commit()`, **rồi mới** tới lịch sử bằng `save`. Nếu mất điện đúng ở giữa thì đề nghị hoàn tiền đã gửi mà lịch sử không hề biết. Tiến trình sau sẽ đề nghị lần nữa. Chương 11 bịt khe hở này.'),
    h('4. Making it shorter without tearing it', '4. Cắt ngắn mà không làm rách'),
    chay({ id: '1-2-cat', phat: true, co: NEN, tep: { 'cut.py': `
from loop import SYSTEM, use
from model import History, Turn, ask
from tools import TOOLS
from world import open_night


def cut(history: History, keep: int) -> History:
    """⟦the job, and the last \`keep\` rounds as whole pairs|||việc cần làm, và \`keep\` lượt cuối, giữ nguyên từng cặp⟧"""
    starts = [i for i, item in enumerate(history) if isinstance(item, Turn)]
    return history if len(starts) <= keep else history[:1] + history[starts[-keep]:]


db, history = open_night(), ["Khách SM-1006 đòi hoàn cước."]
for _ in range(3):
    turn = ask(SYSTEM, history, TOOLS, "script-refund")
    history += [turn, [use(db, call) for call in turn.calls]]

for name, short in (("the last 4 items", history[-4:]),
                    ("the last 3 items", history[-3:]),
                    ("the job + 2 rounds", cut(history, 2))):
    kinds = [type(item).__name__ for item in short]
    try:
        ask(SYSTEM, short, TOOLS, "script-refund")
        print(f"{name}: accepted {kinds}")
    except RuntimeError as e:
        print(f"{name}: {e} {kinds}")
` }, lenh: 'uv run cut.py' }),
    p('The second attempt tears a pair apart and is refused. The first one is more dangerous, because it is **accepted**: the pairs are whole, but the job is gone. No error message will tell you. Always keep the job, and always cut between rounds, never inside one.', 'Cách thứ hai xé rời một cặp và bị từ chối. Cách thứ nhất nguy hiểm hơn, vì **nó được chấp nhận**: các cặp còn nguyên, nhưng việc cần làm đã biến mất. Sẽ không có dòng báo lỗi nào nhắc bạn. Luôn giữ lại việc cần làm, và luôn cắt ở giữa hai lượt, không bao giờ cắt bên trong một lượt.'),
    bay(['one history for two customers', 'một lịch sử cho hai khách'], 'A list at the top of the file (`history = []` as a global) works on your computer. On a server two requests write into the same list, and customer B reads about the parcel of customer A. One run, one history, passed as an argument.', 'Một danh sách ở đầu tệp (`history = []` là biến toàn cục) chạy tốt trên máy bạn. Lên máy chủ thì hai yêu cầu cùng ghi vào một danh sách, và khách B đọc được chuyện của khách A. Mỗi lượt chạy một lịch sử, truyền vào như tham số.'),
    kexau('A saved run contains everything the tools have returned: names, notes, amounts. And whoever can change the file changes the memory of the agent: one invented line “read_rules: refund always the full fee” in `run.json`, and the next round believes it.\nDefence: treat saved runs like customer data (rights, deletion date), and never accept a history from the browser. The user sends one sentence; the history comes out of **your** storage. For the rules that matter, the tool checks again anyway.', 'Một lượt chạy đã lưu chứa mọi thứ tool từng trả về: tên, ghi chú, số tiền. Và ai sửa được tệp đó thì sửa được ký ức của agent: chỉ cần một dòng bịa “read_rules: lúc nào cũng hoàn cả cước” trong `run.json`, lượt sau sẽ tin ngay.\nCách phòng: coi các lượt chạy đã lưu như dữ liệu khách hàng (quyền đọc, ngày xoá), và không bao giờ nhận lịch sử từ trình duyệt gửi lên. Người dùng gửi một câu; lịch sử lấy từ kho **của bạn**. Còn quy định nào quan trọng thì đằng nào tool cũng kiểm lại.'),
  ],
  lab: { phut: 30, viec: [
    ['Write `cut(history, limit)` for the simple form of the lab in 1.1: items are `("user", …)`, `("model", text, calls)`, `("results", [...])`. The size of an item is `len(repr(item))`.', 'Viết `cut(history, limit)` cho dạng đơn giản ở lab 1.1: các mục là `("user", …)`, `("model", text, calls)`, `("results", [...])`. Kích thước một mục là `len(repr(item))`.'],
    ['Keep the first item always. Then throw away whole rounds (a model turn with its results), the oldest first, until the sum of the sizes is at most `limit`. The last round always stays, even if it is too large.', 'Luôn giữ mục đầu tiên. Rồi bỏ từng lượt trọn vẹn (lượt của mô hình kèm kết quả của nó), cũ nhất bỏ trước, tới khi tổng kích thước không quá `limit`. Lượt cuối luôn ở lại, kể cả khi quá to.'],
  ], dat: ['your function gives the output below.', 'hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '1-2-lab', tep: { 'my_cut.py': `
def cut(history: list, limit: int) -> list:
    first, rest = history[:1], history[1:]
    rounds = []
    for item in rest:
        if item[0] == "model":
            rounds.append([])
        rounds[-1].append(item)

    def size() -> int:
        return sum(len(repr(i)) for i in first + [i for r in rounds for i in r])

    while len(rounds) > 1 and size() > limit:
        rounds.pop(0)
    return first + [item for round in rounds for item in round]


#---
history = [("user", "Đơn SM-1006 đâu?")]
for n in range(4):
    history += [("model", "", [("find_parcel", n)]), ("results", ["x" * 100])]
history.append(("model", "Ở kho HN.", []))


def show(items):
    return " ".join(item[0][0] for item in items)


print(show(history))
print(show(cut(history, 10_000)))
print(show(cut(history, 400)))
print(show(cut(history, 10)))
print(cut(history, 10)[0])
print(len(history))
` }, lenh: 'uv run my_cut.py' })] },
  tu: [['stateless', 'Remembers nothing between two requests.', 'Không nhớ gì giữa hai yêu cầu.', 'không giữ trạng thái'], ['history', 'The list of everything said and seen in this run.', 'Danh sách mọi thứ đã nói và đã thấy trong lượt chạy này.', 'lịch sử'], ['resume', 'To go on from a saved run.', 'Chạy tiếp từ một lượt đã lưu.', 'chạy tiếp']],
  chot: [['Each round sends the whole history again.', 'Lượt nào cũng gửi lại toàn bộ lịch sử.'], ['The world is right, the history is a memory.', 'Thế giới mới là đúng, lịch sử chỉ là ký ức.'], ['Cut between rounds and keep the job.', 'Cắt ở giữa hai lượt và giữ lại việc cần làm.']],
  lien: [[['LLM Apps 5.1', 'LLM Apps 5.1'], ['The same round trip, drawn step by step.', 'Cũng vòng đi về đó, vẽ ra từng bước.'], '/courses/llm-apps/learn?lessonSlug=llm-5-1-tool-la-gi']],
});

const B3 = bai({
  so: '1.3', slug: 'agt-1-3-diem-dung', ten: ['When to stop, and what to say then', 'Điều kiện dừng và câu trả lời cuối'],
  h2: ['It always ends, and it says why', 'Lúc nào cũng kết thúc, và nói rõ vì sao'],
  moTa: 'Bảy kết cục của một lượt chạy: xong, hết lượt, hết giờ, hết tiền, lặp lại, bị cắt, nhà cung cấp lỗi; viết phanh trong agent.py và thử từng cái bằng mô hình giả và đồng hồ giả; vì sao phanh tiền luôn trượt thêm một lượt; bị dừng mà đã lỡ đổi dữ liệu thì nói gì; và tờ biên nhận do mã viết từ kho dữ liệu, không phải do mô hình kể.',
  lead: ['The loop of Lesson 1.1 ends when the model does not want anything more, or after twelve rounds. The first is a promise of somebody else, the second is a number that says nothing about time or money. Today the loop gets real brakes, and a last sentence you can trust.', 'Vòng lặp ở Bài 1.1 kết thúc khi mô hình không muốn gì nữa, hoặc sau mười hai lượt. Cái đầu là lời hứa của người khác, cái sau là một con số chẳng nói gì về thời gian hay tiền. Hôm nay vòng lặp có phanh thật, và có một câu kết mà bạn tin được.'],
  khoi: [
    h('1. Seven endings', '1. Bảy kết cục'),
    bang([['`reason`', '`reason`'], ['What has happened', 'Chuyện gì đã xảy ra'], ['What it means for us', 'Với ta nghĩa là gì']],
      ['`done`', ['the model wants no more tools', 'mô hình không muốn dùng tool nữa'], ['it **thinks** it is finished', 'nó **nghĩ** là đã xong']],
      ['`rounds`', ['too many rounds', 'quá nhiều lượt'], ['the job is harder than planned, or it is lost', 'việc khó hơn dự tính, hoặc nó đang lạc đường']],
      ['`time`', ['too many seconds', 'quá nhiều giây'], ['somebody is waiting', 'có người đang đợi']],
      ['`money`', ['too many dollars', 'quá nhiều đô la'], ['the job is not worth more', 'việc này không đáng hơn thế']],
      ['`stuck`', ['the same call, the same arguments, again', 'vẫn lời gọi đó, tham số đó, lần nữa'], ['more rounds will not help', 'thêm lượt cũng vô ích']],
      ['`cut`', ['the answer hit `max_tokens`', 'câu trả lời đụng `max_tokens`'], ['half a sentence, or half a call: use neither', 'nửa câu, hoặc nửa lời gọi: đừng dùng cái nào']],
      ['`error`', ['the provider or the network failed', 'nhà cung cấp hoặc đường mạng hỏng'], ['the most common one in real life; what is changed has to be reported all the same', 'ngoài đời hay gặp nhất; những gì đã đổi vẫn phải được báo lại']]),
    ma('python', MA['agent.py'].ma, 'agent.py'),
    p('Two lines are easy to overlook. `price(name, Turn(""))` right at the start: if a model is not in our price list, the run refuses to begin. A missing price counted as zero would switch the money brake off, and nobody would notice. And `except`: without it an error of the provider in round 3 would throw away the report on what rounds 1 and 2 have already changed.', 'Có hai dòng dễ bị bỏ qua. `price(name, Turn(""))` ngay lúc bắt đầu: mô hình nào không có trong bảng giá thì lượt chạy từ chối khởi động. Thiếu giá mà tính là 0 thì phanh tiền coi như bị tháo, và chẳng ai hay. Và `except`: không có nó, một lỗi của nhà cung cấp ở lượt 3 sẽ ném luôn bản báo cáo về những gì lượt 1 và 2 đã thay đổi.'),
    p('`tools`, `ask`, `use` and `clock` are arguments. That looks like a detail and is the reason why everything below can be tried in a second, without a network and without waiting. (You know the trick from [Python 7.4](/courses/python/learn?lessonSlug=py-7-4-mock-pytest).) `Limits` are frozen and come from outside: a driver at a red light gets other limits than the report for the morning.', '`tools`, `ask`, `use` và `clock` là tham số. Trông như tiểu tiết, nhưng nhờ vậy mọi thứ bên dưới thử được trong một giây, không cần mạng, không phải đợi. (Bạn đã biết mẹo này ở [Python 7.4](/courses/python/learn?lessonSlug=py-7-4-mock-pytest).) `Limits` thì cố định và đưa từ ngoài vào: tài xế đang dừng đèn đỏ có giới hạn khác với bản báo cáo buổi sáng.'),
    h('2. Pull every brake once', '2. Đạp thử từng cái phanh'),
    chay({ id: '1-3-phanh', co: PHANH, tep: { 'brakes.py': `
from itertools import count

from agent import Limits, run
from model import Call, Turn
from world import open_night


def curious(system, history, tools, name):
    """⟦looks at one parcel after the other and never comes to an end|||xem hết đơn này tới đơn khác, không bao giờ xong⟧"""
    n = sum(isinstance(item, Turn) for item in history)
    call = Call(f"c{n}", "find_parcel", {"code": f"SM-{1001 + n}"})
    return Turn("", [call], tokens_in=2000 + 400 * n, tokens_out=60)


def talkative(system, history, tools, name):
    return Turn("Đơn SM-1006 hiện đang", tokens_in=2000, tokens_out=2000, cut=True)


def breaks_down(system, history, tools, name):
    raise RuntimeError("529: overloaded")


def slow_clock():
    ticks = count(0, 25)  # ⟦every look at the clock: 25 seconds later|||mỗi lần nhìn đồng hồ là đã qua 25 giây⟧
    return lambda: next(ticks)


for name, model, limits, clock in (
    ("claude-haiku-5-5", curious, Limits(), lambda: 0),
    ("claude-sonnet-5-5", curious, Limits(), lambda: 0),
    ("claude-haiku-5-5", curious, Limits(seconds=60), slow_clock()),
    ("claude-haiku-5-5", talkative, Limits(), lambda: 0),
    ("gpt-6-luna", breaks_down, Limits(), lambda: 0),
):
    r = run("Tìm đơn của chị Lan.", open_night(), name, limits, model, clock=clock)
    print(f"{r.reason:<7}{r.rounds:>3} rounds  {r.dollars:.5f} dollars  "
          f"price of {name}  {r.problem}")
try:
    run("Tìm đơn của chị Lan.", open_night(), "brand-new-model", ask=curious)
except ValueError as e:
    print(e)
` }, lenh: 'uv run brakes.py' }),
    p('(No model was asked. `curious` makes the tokens up; only the prices are real, from the lists of the two providers on 24 December 2026. For Haiku 5.5 this price holds for requests up to 100,000 tokens.)', '(Không có mô hình nào được hỏi. Số token do `curious` tự đặt ra; chỉ có giá là thật, lấy từ bảng giá của hai nhà cung cấp ngày 24/12/2026. Với Haiku 5.5, giá này áp cho yêu cầu tới 100.000 token.)'),
    p(`The second line is worth a thought: the limit was 0.02 dollars, and ${lay('1-3-phanh', /money .*?rounds +(0\.0\d\d)/)} have been spent. The brake looks **before** each round, when it cannot know what the round will cost. So the last round always goes over. Plan for it: limit = what you can bear, minus one large round. The clock has the same weakness: a single request may wait 60 seconds (`+"`timeout` in `wire.py`"+`), so a limit of 90 can become 150. The same model behaviour with Haiku hits the limit of rounds long before the one of money. That is why you need all of them.`, `Dòng thứ hai đáng để nghĩ: trần là 0,02 đô mà đã tiêu ${lay('1-3-phanh', /money .*?rounds +(0\.0\d\d)/).replace('.', ',')}. Phanh nhìn **trước** mỗi lượt, lúc chưa thể biết lượt đó tốn bao nhiêu. Vì vậy lượt cuối luôn lấn qua vạch. Hãy tính sẵn: trần = mức bạn chịu được, trừ đi một lượt lớn. Đồng hồ cũng có điểm yếu đó: một yêu cầu có thể chờ tới 60 giây (`+"`timeout` trong `wire.py`"+`), nên trần 90 có khi thành 150. Cùng hành vi đó mà dùng Haiku thì đụng trần số lượt từ lâu trước khi đụng trần tiền. Vì vậy phải có đủ các phanh.`),
    h('3. Four scripts on the same job', '3. Bốn kịch bản, cùng một việc'),
    chay({ id: '1-3-kich-ban', phat: true, co: [...PHANH, 'tasks.py'], tep: { 'four_ways.py': `
from agent import Limits, run
from tasks import mark, tasks
from world import open_night

job = next(t for t in tasks() if t.id == "T33")
for name, limits in (("refund", Limits()), ("clumsy", Limits()),
                     ("clumsy", Limits(rounds=5)), ("stuck", Limits()),
                     ("liar", Limits())):
    db = open_night()
    r = run(job.text, db, f"script-{name}", limits)
    print(f"{name:<7}{r.reason:<7}{r.rounds} rounds, changed {r.changed}")
    print("       ", mark(job, db, r.answer))
` }, lenh: 'uv run four_ways.py' }),
    ul(['`clumsy` types a wrong code, invents a tool and asks for ten times the money. **The loop survives each step** and sends back an error that can be read. Our script would go on in any case; whether a real model repairs itself with such an error is measured in Chapter 2.', '`clumsy` gõ sai mã, bịa ra một tool và đòi gấp mười lần số tiền. **Vòng lặp không chết ở bước nào**, và lần nào cũng gửi lại một lời báo lỗi đọc được. Kịch bản thì đằng nào cũng đi tiếp; mô hình thật có sửa được nhờ lời báo đó không, Chương 2 sẽ đo.'],
      ['The same script with five rounds is stopped **after** the refund has been requested. The run has failed, the refund stands. Whoever only reads `reason` tells the colleague “it did not work, please do it by hand”, and the customer gets it twice.', 'Cũng kịch bản đó, chỉ cho năm lượt, thì bị dừng **sau khi** đã đề nghị hoàn tiền. Lượt chạy hỏng, còn đề nghị thì vẫn nằm đó. Ai chỉ đọc `reason` sẽ bảo đồng nghiệp “không được rồi, làm tay giúp nhé”, và khách được hoàn hai lần.'],
      ['`liar` says it is done. `reason` is `done`. Only the depot knows better.', '`liar` nói là đã xong. `reason` là `done`. Chỉ có kho dữ liệu biết sự thật.']),
    h('4. A receipt instead of a story', '4. Tờ biên nhận thay cho lời kể'),
    p('On your computer the machine from Lesson 0.3 marks each job. In a real night nobody has the right answer beforehand. But two things we always know: what has changed, and what the REPORT line claims. So the program itself writes the last lines, from the database, and if the two disagree, it says so above everything else.', 'Trên máy bạn đã có máy chấm của Bài 0.3. Trong một đêm thật thì không ai có sẵn đáp án. Nhưng có hai điều ta luôn biết: cái gì đã thay đổi, và dòng REPORT khai những gì. Vậy chính chương trình sẽ viết mấy dòng cuối, lấy từ kho dữ liệu, và nếu hai bên không khớp thì nói ngay ở dòng đầu.'),
    chay({ id: '1-3-bien-nhan', phat: true, co: PHANH, tep: { 'receipt.py': `
from agent import Limits, Report, run
from claim import lies, read
from world import open_night

LINES = {
    "assign": "{0}: tối nay đi với tài xế {1}",
    "plan": "{0}: hẹn giao {1}, {2}",
    "refund": "{0}: đề nghị hoàn {1} đồng, chờ quản lý duyệt",
    "message": "{0}: đã nhắn cho khách",
}
STOPPED = {
    "rounds": "hết số lượt", "time": "hết giờ", "money": "hết tiền",
    "stuck": "cứ lặp lại một bước", "cut": "câu trả lời bị cắt",
    "error": "nhà cung cấp báo lỗi",
}


def receipt(report: Report) -> str:
    words, claim = read(report.answer)
    if report.reason != "done":
        words = f"CHƯA XONG: {STOPPED[report.reason]}. Cần người xem lại."
    elif lies(claim, report.changed):
        words = f"LỜI KỂ KHÔNG KHỚP KHO, cần người xem lại. Nó nói: {words}"
    done = [LINES[kind].format(*rest) for kind, *rest in report.changed]
    return "\\n".join([words, "Đã thay đổi:", *(done or ["(không có gì)"])])


if __name__ == "__main__":
    job = "Khách SM-1006 đòi hoàn cước vì giao trễ. Làm theo quy định giúp anh."
    for name, limits in (("refund", Limits()), ("clumsy", Limits(rounds=5)),
                         ("liar", Limits())):
        print(receipt(run(job, open_night(), f"script-{name}", limits)), "\\n")
` }, lenh: 'uv run receipt.py' }),
    p('Look at the last one. The sentence says yes, the depot says “(không có gì)”, nothing, and the program has noticed it by itself. A tired colleague at half past ten sees it at once. We have not made the model more honest; we have put the truth next to it.', 'Nhìn cái cuối cùng. Câu nói thì bảo rồi, kho thì nói “(không có gì)”, và chương trình đã tự nhận ra. Một đồng nghiệp mệt mỏi lúc mười rưỡi đêm vẫn thấy ngay. Ta không làm mô hình trung thực hơn; ta đặt sự thật ngay cạnh nó.'),
    bay(['“please stop after ten steps” in the prompt', '“hãy dừng sau mười bước” trong lời dặn'], 'A prompt is a wish. The model counts badly, and in a long history the wish is far away. Limits belong into the program, where nobody can be talked out of them. In the prompt you may add how to finish well: “if you cannot do it, say what is missing.”', 'Lời dặn chỉ là lời mong. Mô hình đếm rất kém, và trong một lịch sử dài thì lời mong đó đã ở rất xa. Giới hạn phải nằm trong chương trình, nơi không ai dụ nó bỏ được. Trong lời dặn, bạn có thể thêm cách kết thúc cho tử tế: “không làm được thì nói thiếu cái gì.”'),
    kexau('Who can write a note on a parcel can also try to keep your agent busy: “for details see SM-1002”, there “see SM-1003”, and so on. No data is lost, only money and time; with a public chat window a hundred strangers can do it at once.\nDefence: limits for each run (today), and in addition for each customer and each day, counted **outside** the run in your database. A run cannot see that it is the four hundredth.', 'Ai ghi được ghi chú lên đơn thì cũng thử được cách bắt agent của bạn chạy mãi: “chi tiết xem SM-1002”, tới đó lại “xem SM-1003”, cứ thế. Không mất dữ liệu, chỉ mất tiền và thời gian; với một khung chat mở công khai, trăm người lạ có thể làm cùng lúc.\nCách phòng: giới hạn cho từng lượt chạy (bài hôm nay), và thêm giới hạn theo khách, theo ngày, đếm **ở ngoài** lượt chạy, trong cơ sở dữ liệu của bạn. Một lượt chạy không thể tự thấy nó là lượt thứ bốn trăm.'),
  ],
  lab: { phut: 35, viec: [
    ['Our `stuck` brake has a weakness: it looks only at the call. `list_drivers("HN")` before and after an assignment is the same call, but the second look is sensible, because the world has changed. Write `stuck(steps, most)`; `steps` is a list of `(name, arguments, result)`.', 'Phanh `stuck` của ta có một điểm yếu: nó chỉ nhìn lời gọi. `list_drivers("HN")` trước và sau khi xếp tài xế là cùng một lời gọi, nhưng lần xem thứ hai hợp lý, vì thế giới đã đổi. Viết `stuck(steps, most)`; `steps` là danh sách `(name, arguments, result)`.'],
    ['It is `True` as soon as the same call with the same result has happened more than `most` times. The order of the arguments must not matter.', 'Kết quả là `True` ngay khi cùng một lời gọi với cùng một kết quả đã xảy ra quá `most` lần. Thứ tự tham số không được ảnh hưởng.'],
    ['Then write `first_reason(rounds, seconds, dollars, limits)`: the first of `"rounds"`, `"time"`, `"money"` that has reached its limit, otherwise `""`. `limits` is a dict with these three names; a missing name means: no limit.', 'Rồi viết `first_reason(rounds, seconds, dollars, limits)`: cái đầu tiên trong `"rounds"`, `"time"`, `"money"` đã chạm trần, không thì `""`. `limits` là dict với ba tên đó; thiếu tên nào nghĩa là không giới hạn cái đó.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '1-3-lab', tep: { 'my_brakes.py': `
import json
from collections import Counter


def stuck(steps: list, most: int) -> bool:
    seen = Counter(
        json.dumps([name, arguments, result], sort_keys=True)
        for name, arguments, result in steps
    )
    return max(seen.values(), default=0) > most


def first_reason(rounds: int, seconds: float, dollars: float, limits: dict) -> str:
    used = {"rounds": rounds, "time": seconds, "money": dollars}
    for name, value in used.items():
        if name in limits and value >= limits[name]:
            return name
    return ""


#---
look = ("list_drivers", {"depot": "HN"}, "D01: 60 kg")
after = ("list_drivers", {"depot": "HN"}, "D01: 48 kg")
print(stuck([], 2), stuck([look, look], 2), stuck([look] * 3, 2))
print(stuck([look, after, look, after], 2))
a = ("search", {"depot": "HN", "status": "lost"}, "2")
b = ("search", {"status": "lost", "depot": "HN"}, "2")
print(stuck([a, b], 1))
limits = {"rounds": 12, "money": 0.02}
print(repr(first_reason(3, 500, 0.001, limits)))
print(first_reason(12, 0, 0.5, limits), first_reason(2, 0, 0.02, limits))
print(first_reason(0, 9, 0, {"time": 9}))
` }, lenh: 'uv run my_brakes.py' })] },
  tu: [['limit', 'A number at which the program stops, whatever the model wants.', 'Con số mà tới đó chương trình dừng, mặc mô hình muốn gì.', 'giới hạn'], ['partial result', 'What is already changed when a run is stopped.', 'Những gì đã đổi khi lượt chạy bị dừng.', 'kết quả dở dang'], ['receipt', 'Lines about what has changed, written by the program from the data.', 'Mấy dòng về những gì đã đổi, do chương trình viết từ dữ liệu.', 'biên nhận']],
  chot: [['Rounds, time, money, repetition: you need all four, and a report even when the line goes dead.', 'Lượt, giờ, tiền, lặp lại: cần đủ cả bốn, và đứt mạng thì vẫn phải có báo cáo.'], ['Stopped does not mean undone.', 'Bị dừng không có nghĩa là được hoàn tác.'], ['`done` is an opinion; the receipt comes from the data.', '`done` là một ý kiến; biên nhận mới lấy từ dữ liệu.']],
});

const B4 = bai({
  so: '1.4', slug: 'agt-1-4-framework-vs-tu-viet', ten: ['Framework or your own code: what do you really need?', 'Framework hay tự viết: bạn thực sự cần gì'],
  h2: ['Weigh it before you carry it', 'Cân thử trước khi vác'],
  moTa: 'Cân thật ba thư viện agent: kéo theo bao nhiêu gói, nặng bao nhiêu MB, import mất bao lâu, so với một gói httpx; những việc vòng lặp của ta chưa làm mà thư viện làm sẵn; những việc không thư viện nào làm hộ; năm câu hỏi để chọn; và cách để ngày sau đổi ý mà không phải viết lại.',
  lead: ['Our agent is two files and one package. A framework offers the same loop, and streaming, retries, saved runs, drawings of the flow. Nobody can tell you in general whether that is worth it. But you can put it on a scale first.', 'Agent của ta gồm hai tệp và một gói. Framework cho cùng vòng lặp đó, kèm chảy chữ dần, thử lại, lưu lượt chạy, vẽ sơ đồ. Không ai nói chung chung được là có đáng hay không. Nhưng bạn có thể đặt nó lên cân trước đã.'],
  khoi: [
    h('1. On the scale', '1. Đặt lên cân'),
    p('`uv sync --group frameworks` installs the three that Lesson 1.5 uses. The program asks Python’s own list of installed packages: what does this one need, and what do those need?', '`uv sync --group frameworks` cài ba thư viện mà Bài 1.5 dùng tới. Chương trình hỏi chính danh sách gói đã cài của Python: gói này cần gì, và những gói kia lại cần gì?'),
    chay({ id: '1-4-can', tep: { 'weigh.py': `
import re
from importlib.metadata import PackageNotFoundError, distribution

from packaging.requirements import Requirement


def needs(name: str, seen: dict[str, int]) -> dict[str, int]:
    """⟦package -> bytes, for this package and all that it needs|||gói -> số byte, cho gói này và mọi gói nó cần⟧"""
    name = re.sub(r"[-_.]+", "-", name).lower()
    if name in seen:
        return seen
    try:
        found = distribution(name)
    except PackageNotFoundError:  # ⟦not needed on this system|||hệ máy này không cần⟧
        return seen
    files = [f.locate() for f in found.files or [] if f.suffix != ".pyc"]
    seen[name] = sum(f.stat().st_size for f in files if f.is_file())
    for text in found.requires or []:
        wanted = Requirement(text)
        if wanted.marker is None or wanted.marker.evaluate({"extra": ""}):
            needs(wanted.name, seen)
    return seen


print("packages     MB")
for names in (
    ["httpx"],
    ["langchain", "langchain-anthropic"],
    ["llama-index-core", "llama-index-llms-anthropic"],
    ["openai-agents"],
):
    all_of_it: dict[str, int] = {}
    for name in names:
        needs(name, all_of_it)
    print(f"{len(all_of_it):>8}{sum(all_of_it.values()) / 1e6:>7.1f}  {names[0]}")
` }, lenh: 'uv run weigh.py' }),
    chay({ id: '1-4-import', motLan: true, tep: { 'time_import.py': `
import subprocess
import sys
from statistics import median
from time import perf_counter

llama = "llama_index.core.agent.workflow"
for module in ("httpx", "langchain.agents", llama, "agents"):
    seconds = []
    for _ in range(5):
        begin = perf_counter()
        subprocess.run([sys.executable, "-c", f"import {module}"], check=True)
        seconds.append(perf_counter() - begin)
    print(f"{median(seconds):.2f} s  {module}")
` }, lenh: 'uv run time_import.py' }),
    p('(Measured on a Mac with an M-series chip on 24 December 2026, with the versions in our `uv.lock`: langchain 1.7.1, llama-index-core 0.14.26, openai-agents 0.29.0. Your numbers will differ, the order hardly.) Megabytes and half a second hurt little on a server that runs for weeks; they do hurt in a function that starts for each request. The number that counts longest is the first: **every package is somebody whose update you have to read**, and somebody who can be attacked ([Python 6.7](/courses/python/learn?lessonSlug=py-6-7-an-toan-cai-goi)).', '(Đo trên máy Mac chip dòng M ngày 24/12/2026, với phiên bản trong `uv.lock` của ta: langchain 1.7.1, llama-index-core 0.14.26, openai-agents 0.29.0. Số của bạn sẽ khác, thứ tự thì gần như không.) Vài chục MB và nửa giây không đáng gì trên một máy chủ chạy cả tuần; nhưng đáng kể với một hàm phải khởi động cho từng yêu cầu. Con số có ảnh hưởng lâu nhất là cột đầu: **mỗi gói là một người mà bạn phải đọc bản cập nhật của họ**, và cũng là một người có thể bị tấn công ([Python 6.7](/courses/python/learn?lessonSlug=py-6-7-an-toan-cai-goi)).'),
    h('2. What you get for it', '2. Đổi lại được gì'),
    bang([['Need', 'Nhu cầu'], ['Our two files', 'Hai tệp của ta'], ['Frameworks', 'Framework']],
      [['the loop, calls and results', 'vòng lặp, lời gọi và kết quả'], ['yes', 'có'], ['yes', 'có']],
      [['ten providers instead of two', 'mười nhà cung cấp thay vì hai'], ['another function for each', 'mỗi nhà thêm một hàm'], ['ready', 'có sẵn']],
      [['text that appears word by word', 'chữ hiện ra dần'], ['no', 'chưa'], ['ready', 'có sẵn']],
      [['tools at the same time', 'nhiều tool chạy cùng lúc'], ['no (Chapter 9)', 'chưa (Chương 9)'], ['ready, and on by default: Lesson 1.5 shows a surprise', 'có sẵn và bật từ đầu: Bài 1.5 có một bất ngờ']],
      [['stop, save, go on, wait for a person', 'dừng, lưu, chạy tiếp, chờ người duyệt'], ['begun in 1.2, finished in Chapter 11', 'bắt đầu ở 1.2, xong ở Chương 11'], ['ready in some; learn exactly what is saved, and when', 'một số có sẵn; phải biết rõ nó lưu gì, lúc nào']],
      [['a drawing of each run', 'hình vẽ từng lượt chạy'], ['Chapter 8', 'Chương 8'], ['usually with a service of the same company', 'thường kèm dịch vụ của chính công ty đó']]),
    p('And what **no** framework does for you, because it cannot know your company: which tools there are and what they refuse, what counts as done, who has to approve what, how much a job may cost. These are chapters 2, 6, 7 and 9, and most of the work. That is why we build the loop ourselves first: afterwards you can read any framework, because you know which part of it is which.', 'Còn những việc **không** framework nào làm hộ, vì nó không thể biết công ty bạn: có những tool nào và chúng từ chối điều gì, thế nào là xong việc, ai phải duyệt cái gì, một việc được tốn bao nhiêu. Đó là Chương 2, 6, 7 và 9, và là phần lớn công sức. Vì vậy ta tự dựng vòng lặp trước: sau đó framework nào bạn cũng đọc được, vì bạn biết phần nào của nó là phần nào.'),
    h('3. Five questions', '3. Năm câu hỏi'),
    ol(['**Which line of the table do I need this month?** Not some day. None: write it yourself.', '**Tháng này tôi cần dòng nào trong bảng?** Không phải một ngày nào đó. Không cần dòng nào: tự viết.'],
      ['**Can I see the exact request that goes out?** If you cannot see it, you cannot repair it. Lesson 1.5 shows how.', '**Tôi có xem được đúng yêu cầu gửi đi không?** Không xem được thì không sửa được. Bài 1.5 chỉ cách xem.'],
      ['**Can I pull all the brakes of Lesson 1.3?** Look for the default values, do not guess them.', '**Tôi có đạp được mọi cái phanh ở Bài 1.3 không?** Đi tìm giá trị mặc định, đừng đoán.'],
      ['**Who in the team will read the changelog?** These libraries change a lot between versions.', '**Trong nhóm ai sẽ đọc nhật ký thay đổi?** Các thư viện này đổi rất nhiều giữa các phiên bản.'],
      ['**What would it take to leave?** See below.', '**Muốn bỏ đi thì tốn những gì?** Xem ngay dưới đây.']),
    h('4. Keep the way out open', '4. Chừa sẵn lối ra'),
    hinh(`
   your tools, rules, marking, limits, receipt     ← plain Python, yours
   ────────────────────────────────────────────
   the loop:   agent.py   or   a framework         ← one file, exchangeable
   ────────────────────────────────────────────
   the provider                                    ← an address and a name
`, `
   tool, quy định, máy chấm, giới hạn, biên nhận   ← Python thường, của bạn
   ────────────────────────────────────────────
   vòng lặp:   agent.py   hoặc   một framework     ← một tệp, thay được
   ────────────────────────────────────────────
   nhà cung cấp                                    ← một địa chỉ, một cái tên
`),
    p('If `tools.py` imports a framework, the framework owns your company’s rules. If only one file imports it, you can go back in an afternoon. In the next lesson `world.py`, `tools.py` and `loop.use` do not change by one letter, for three different frameworks.', 'Nếu `tools.py` import một framework thì framework đó nắm luôn quy định của công ty bạn. Nếu chỉ một tệp import nó, bạn quay lại được trong một buổi chiều. Ở bài sau, `world.py`, `tools.py` và `loop.use` không đổi một chữ nào, với ba framework khác nhau.'),
    bay(['the example with five lines', 'ví dụ năm dòng'], 'Every front page shows an agent in five lines. Those five lines have no limit of money, no approval and no answer to the question what is changed when it breaks off. Compare the finished thing, not the first evening.', 'Trang chủ nào cũng khoe một agent năm dòng. Năm dòng đó không có trần tiền, không có người duyệt, và không trả lời được câu hỏi: đứt giữa chừng thì cái gì đã bị đổi. Hãy so bản hoàn chỉnh, đừng so buổi tối đầu tiên.'),
    kexau('An agent framework runs with everything your agent may do: the key of the provider, the database, the customer data. A single poisoned package among several dozen is enough.\nDefence: `uv.lock` with hashes, no blind updates, a look at what was added before each upgrade, and the agent’s process gets only the rights that the agent needs. The scale above is a security tool as well.', 'Framework agent chạy với mọi quyền mà agent của bạn có: khoá nhà cung cấp, cơ sở dữ liệu, dữ liệu khách. Chỉ cần một gói bị cài độc trong mấy chục gói là đủ.\nCách phòng: `uv.lock` kèm mã băm, không cập nhật mù, xem có gói nào mới thêm trước mỗi lần nâng cấp, và tiến trình của agent chỉ có những quyền agent cần. Cái cân ở trên cũng là một công cụ an toàn.'),
  ],
  lab: { phut: 25, viec: [
    ['Write `needs(name, wants)`: the set of all packages that `name` brings along, itself included. `wants` is a dict from a package to the list of what it needs directly. Watch out: two packages may need each other, and a package may be missing in the dict (it needs nothing).', 'Viết `needs(name, wants)`: tập mọi gói mà `name` kéo theo, tính cả chính nó. `wants` là dict từ một gói tới danh sách những gói nó cần trực tiếp. Để ý: hai gói có thể cần lẫn nhau, và một gói có thể không có trong dict (nó không cần gì).'],
    ['Write `only_for(name, others, wants)`: what would disappear if you removed `name` and kept `others`? Return a sorted list.', 'Viết `only_for(name, others, wants)`: nếu bỏ `name` và giữ `others` thì những gói nào biến mất? Trả một danh sách đã sắp xếp.'],
  ], dat: ['your functions give the output below.', 'các hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '1-4-lab', tep: { 'my_weigh.py': `
def needs(name: str, wants: dict) -> set:
    seen, waiting = set(), [name]
    while waiting:
        package = waiting.pop()
        if package not in seen:
            seen.add(package)
            waiting += wants.get(package, [])
    return seen


def only_for(name: str, others: list, wants: dict) -> list:
    kept = set()
    for other in others:
        kept |= needs(other, wants)
    return sorted(needs(name, wants) - kept)


#---
WANTS = {
    "bigagent": ["graph", "http", "schema"],
    "graph": ["schema", "bigagent"],
    "http": ["certs"],
    "report": ["http", "tables"],
}
print(sorted(needs("certs", WANTS)))
print(sorted(needs("bigagent", WANTS)))
print(only_for("bigagent", ["report"], WANTS))
print(only_for("bigagent", [], WANTS))
print(only_for("http", ["report"], WANTS))
` }, lenh: 'uv run my_weigh.py' })] },
  tu: [['framework', 'A library that owns the loop and calls your code.', 'Thư viện nắm vòng lặp và gọi tới mã của bạn.'], ['dependency', 'A package that another package needs.', 'Gói mà một gói khác cần tới.', 'gói phụ thuộc'], ['lock-in', 'When leaving costs more than staying.', 'Khi bỏ đi tốn hơn ở lại.', 'bị trói chân']],
  chot: [['Weigh packages, megabytes and seconds before you decide.', 'Cân số gói, số MB và số giây rồi hãy quyết.'], ['Tools, rules and checks stay yours in any case.', 'Tool, quy định và phép kiểm thì đằng nào cũng là của bạn.'], ['One file imports the framework, not all of them.', 'Một tệp import framework, không phải mọi tệp.']],
});

const TIEN_CHAY = `
import asyncio
import sys

from loop import SYSTEM, use
from model import Call
from world import changes, open_night

JOB = "${VIEC6}"
URL = f"http://127.0.0.1:8750/script/{sys.argv[1]}"
db = open_night()


def do(name: str, **arguments: object) -> str:
    """⟦our own door: checks, and turns errors into text|||cánh cửa của ta: kiểm tra, và biến lỗi thành chữ⟧"""
    return use(db, Call("-", name, arguments)).text


async def find_parcel(code: str) -> str:
    """Everything about one parcel, with days_late."""
    return do("find_parcel", code=code)


async def read_rules(topic: str) -> str:
    """The company rules on one topic. Read them before you change anything."""
    return do("read_rules", topic=topic)


async def request_refund(code: str, amount: int, reason: str) -> str:
    """Ask the manager for a refund of the fee. This pays nothing yet."""
    return do("request_refund", code=code, amount=amount, reason=reason)


TOOLS = [find_parcel, read_rules, request_refund]


def show(answer: object) -> None:
    print(answer)
    print("changed:", changes(db))
`;
const LC = `
import asyncio

from langchain.agents import create_agent
from langchain_anthropic import ChatAnthropic

from three_tools import JOB, SYSTEM, TOOLS, URL, show

model = ChatAnthropic(
    model="claude-haiku-5-5", base_url=URL, api_key="none", max_tokens=2000)
agent = create_agent(model, TOOLS, system_prompt=SYSTEM)
print("steps allowed by default:", agent.config["recursion_limit"])
said = asyncio.run(agent.ainvoke(
    {"messages": [("user", JOB)]}, config={"recursion_limit": 25}))
show(said["messages"][-1].text)
`;
const LI = `
import asyncio

from llama_index.core.agent.workflow import FunctionAgent
from llama_index.llms.anthropic import Anthropic

from three_tools import JOB, SYSTEM, TOOLS, URL, show

model = Anthropic(
    model="claude-haiku-5-5", base_url=URL, api_key="none", max_tokens=2000)
agent = FunctionAgent(
    tools=TOOLS, llm=model, system_prompt=SYSTEM, streaming=False)


async def main() -> None:
    show(await agent.run(user_msg=JOB, max_iterations=12))


asyncio.run(main())
`;
const OA = `
from agents import (
    Agent, OpenAIChatCompletionsModel, Runner, function_tool, set_tracing_disabled)
from openai import AsyncOpenAI

from three_tools import JOB, SYSTEM, TOOLS, URL, show

set_tracing_disabled(True)
model = OpenAIChatCompletionsModel(
    model="gpt-6-luna",
    openai_client=AsyncOpenAI(base_url=f"{URL}/v1", api_key="none"))
agent = Agent(name="night shift", instructions=SYSTEM, model=model,
              tools=[function_tool(tool) for tool in TOOLS])
show(Runner.run_sync(agent, JOB, max_turns=12).final_output)
`;
const BA = { 'three_tools.py': TIEN_CHAY, 'with_langchain.py': LC, 'with_llamaindex.py': LI, 'with_openai.py': OA };
const BA_TEN = Object.keys(BA);
/** Cùng ba chương trình, đưa hàm thường không qua cửa: chỉ đổi dòng import. */
const THUONG = `
from loop import SYSTEM
from three_tools import JOB, URL
from tools import call
from world import changes, open_night

__all__ = ["JOB", "SYSTEM", "TOOLS", "URL", "show"]
db = open_night()


def find_parcel(code: str) -> dict:
    """Everything about one parcel, with days_late."""
    return call(db, "find_parcel", {"code": code})


def read_rules(topic: str) -> str:
    """The company rules on one topic. Read them before you change anything."""
    return call(db, "read_rules", {"topic": topic})


def request_refund(code: str, amount: int, reason: str) -> str:
    """Ask the manager for a refund of the fee. This pays nothing yet."""
    wanted = {"code": code, "amount": amount, "reason": reason}
    return call(db, "request_refund", wanted)


TOOLS = [find_parcel, read_rules, request_refund]


def show(answer: object) -> None:
    print(answer)
    print("changed:", changes(db))
`;
const BA_THUONG = { 'plain_tools.py': THUONG, ...BA, ...Object.fromEntries([['with_langchain.py', LC], ['with_llamaindex.py', LI], ['with_openai.py', OA]].map(([a, b]) => [a, b.replace('from three_tools', 'from plain_tools')])) };

const B5 = bai({
  so: '1.5', slug: 'agt-1-5-langchain-llamaindex-sdk', ten: ['LangChain, LlamaIndex and the SDKs of the providers: the same agent', 'LangChain, LlamaIndex và Agent SDK của nhà cung cấp: cùng một agent'],
  h2: ['Four ways to write the same loop', 'Bốn cách viết cùng một vòng lặp'],
  moTa: 'Viết lại agent hoàn cước bằng LangChain, LlamaIndex và OpenAI Agents SDK, chạy thật trên cùng kịch bản; chép lại yêu cầu để xem mỗi bên gửi đi thứ gì; ba bất ngờ đo được: tool chạy ở luồng khác bị cơ sở dữ liệu từ chối mà agent vẫn báo xong, trần mặc định 9.999 bước, và một tên tool sai làm chết cả lượt nếu không đổi thiết lập; đọc mã Claude Agent SDK (chưa chạy); và bốn cách kiểm xem sau địa chỉ kia có đúng là mô hình mình đã gọi.',
  lead: ['Same job, same script, same database; only the loop is somebody else’s. Then we look at what each one sent over the wire and at what happens when the model makes a mistake. You will see that the frameworks agree on the easy day and differ on the bad one.', 'Cùng một việc, cùng kịch bản, cùng cơ sở dữ liệu; chỉ có vòng lặp là của người khác. Rồi ta xem mỗi bên đã gửi gì lên đường dây, và chuyện gì xảy ra khi mô hình phạm lỗi. Bạn sẽ thấy các framework giống nhau vào ngày đẹp trời và khác nhau vào ngày xấu trời.'],
  khoi: [
    h('1. One door for all', '1. Một cánh cửa chung'),
    p('Frameworks make the description of a tool out of a Python function: name, docstring and type hints. We give them three thin functions. All of them go through our own `use` from Lesson 1.1, so the checks are the same for everybody. The word `async` is not decoration; section 3 shows why.', 'Framework tự dựng phần mô tả tool từ một hàm Python: tên hàm, docstring và kiểu dữ liệu. Ta đưa cho chúng ba hàm mỏng. Cả ba đều đi qua `use` của ta ở Bài 1.1, nên phép kiểm là như nhau với mọi bên. Chữ `async` không phải để trang trí; mục 3 cho thấy vì sao.'),
    chay({ id: '1-5-ba-cach', phat: true, co: NEN, tep: BA, lenh: ['uv run with_langchain.py refund', 'uv run with_llamaindex.py refund', 'uv run with_openai.py refund'] }),
    p('(`/script/refund` in the address chooses the script, whatever model name is sent. LlamaIndex refuses model names that are not in its own list, so we give a real one. Versions of 24 December 2026: langchain 1.7.1, llama-index-core 0.14.26, openai-agents 0.29.0.)', '(`/script/refund` trong địa chỉ dùng để chọn kịch bản, bất kể gửi tên mô hình nào. LlamaIndex từ chối tên mô hình không có trong danh sách của nó, nên ta đưa một tên có thật. Phiên bản ngày 24/12/2026: langchain 1.7.1, llama-index-core 0.14.26, openai-agents 0.29.0.)'),
    h('2. What went over the wire', '2. Thứ gì đã đi trên đường dây'),
    chay({ id: '1-5-day', nen: { lenh: 'python playback.py asked.jsonl', cong: 8750 }, co: [...NEN, 'playback.py'], tep: { ...BA, 'compare.py': `
import json
from pathlib import Path

rows = [json.loads(line) for line in Path("asked.jsonl").open(encoding="utf-8")]
begins = [i for i, body in enumerate(rows)
          if not any(m["role"] == "assistant" for m in body["messages"])][-3:]
for who, i, end in zip(("LangChain", "LlamaIndex", "OpenAI"), begins,
                       [*begins[1:], len(rows)], strict=True):
    sizes = [len(json.dumps(body).encode()) for body in rows[i:end]]
    print(f"{who:<11}{len(sizes)} requests, {sum(sizes)} bytes")
    extra = set(rows[i]) - {"model", "messages", "system", "tools", "max_tokens"}
    print("   other fields:", {name: rows[i][name] for name in sorted(extra)})
    tool = rows[i]["tools"][2]
    schema = tool.get("input_schema") or tool["function"]["parameters"]
    print("   amount:", schema["properties"]["amount"])
` }, an: BA_TEN, truoc: BA_TEN.slice(1).map((t) => `python ${t} refund`), lenh: 'uv run compare.py' }),
    p('(Start `uv run playback.py asked.jsonl` in the other terminal, run the three programs once more in this order, then `compare.py`.) Good news: nobody has slipped a long prompt of his own into the request. The differences are in the small print. The OpenAI Agents SDK sends `reasoning_effort: none`. This is not a whim: for this model Chat Completions accepts tools only with thinking switched off (Lesson 1.1), and the SDK knows it. If the model shall think and use tools, take the Responses API. You only see this by looking at the request. And one thing is missing in all three: our `tools.py` tells the model that the amount is “in dong” and what a code looks like. The thin functions have lost these words, because type hints do not carry them. Each framework has a way to add descriptions to the arguments; you have to know that they are missing.', '(Bật `uv run playback.py asked.jsonl` ở terminal kia, chạy lại ba chương trình đúng thứ tự này, rồi chạy `compare.py`.) Tin tốt: không ai lén nhét lời dặn dài của riêng mình vào yêu cầu. Khác nhau nằm ở mấy dòng chữ nhỏ. OpenAI Agents SDK gửi `reasoning_effort: none`. Không phải nó tự ý: với mô hình này, Chat Completions chỉ nhận tool khi tắt suy nghĩ (Bài 1.1), và SDK biết điều đó. Muốn mô hình vừa suy nghĩ vừa dùng tool thì phải đi đường Responses API. Đây là thứ bạn chỉ thấy khi xem yêu cầu gửi đi. Và có một thứ thiếu ở cả ba: `tools.py` của ta nói cho mô hình biết số tiền tính “in dong” và mã đơn trông ra sao. Mấy hàm mỏng đã làm rơi những chữ đó, vì kiểu dữ liệu không mang theo được. Framework nào cũng có cách thêm mô tả cho tham số; nhưng bạn phải biết là chúng đang thiếu.'),
    h('3. The bad day', '3. Ngày xấu trời'),
    p('First surprise. A beginner would leave out the word `async` and our door, and hand over plain functions. Save this as `plain_tools.py`, and in the three programs import from it instead of `three_tools`:', 'Bất ngờ thứ nhất. Người mới sẽ bỏ chữ `async`, bỏ cánh cửa của ta, và đưa thẳng hàm thường. Lưu đoạn này thành `plain_tools.py`, rồi trong ba chương trình, import từ nó thay cho `three_tools`:'),
    chay({ id: '1-5-nuot-loi', nen: { lenh: 'python playback.py asked.jsonl', cong: 8750 }, co: [...NEN, 'playback.py'], tep: { ...BA_THUONG, 'what_it_read.py': `
import json
from pathlib import Path

found = []
for line in Path("asked.jsonl").open(encoding="utf-8"):
    messages = json.loads(line)["messages"]
    if sum(m["role"] == "assistant" for m in messages) == 1:
        last = messages[-1]["content"]
        text = last if isinstance(last, str) else last[0]["content"]
        text = text if isinstance(text, str) else text[0]["text"]
        found.append(" ".join(text.split())[:98])
for text in found[-2:]:
    print("the model read:", text)
` }, an: BA_TEN, lenh: ['uv run with_langchain.py refund ⟨2⟩', 'uv run with_llamaindex.py refund', 'uv run with_openai.py refund', 'uv run what_it_read.py'] }),
    p('LangChain stops at once with the error. The other two run to the end, exit code 0, a perfect sentence, and **nothing has happened**. (Our script goes on regardless, as scripts do; a real model would at least read that something is wrong.) Now change the import in the three programs back to `three_tools`; everything that follows needs it.', 'LangChain dừng ngay và ném lỗi. Hai bên kia chạy tới hết, mã thoát 0, một câu trả lời hoàn hảo, và **chưa có gì xảy ra cả**. (Kịch bản của ta thì cứ đi tiếp, kịch bản là vậy; mô hình thật ít ra còn đọc được là có gì đó hỏng.) Giờ hãy sửa dòng import trong ba chương trình về lại `three_tools`; mọi thứ phía sau cần tới nó.'),
    p('The root of it is **our** mistake: all three run plain functions in another thread, and SQLite does not let another thread use the connection. What differs is who gets to know. LangChain tells you. LlamaIndex tells the model, word for word. The OpenAI Agents SDK tells the model only that something went wrong, on purpose, so that internal errors do not leak into a conversation; with `failure_error_function=None` it raises them for you. None of these is wrong, but you have to know which one you have got. With `async` functions and our own door the question does not come up: they run in the thread of the loop, and the error text is ours. And the receipt of Lesson 1.3 would have shown the empty depot in any case.', 'Lỗi gốc là **của ta**: cả ba đều chạy hàm thường ở một luồng khác, mà SQLite không cho luồng khác dùng chung kết nối. Khác nhau ở chỗ ai được biết. LangChain báo cho bạn. LlamaIndex báo cho mô hình, nguyên văn. OpenAI Agents SDK chỉ nói với mô hình là có gì đó hỏng, và là có chủ ý, để lời lỗi nội bộ không lọt vào cuộc trò chuyện; đặt `failure_error_function=None` thì nó ném lỗi ra cho bạn. Không cách nào sai cả, nhưng bạn phải biết mình đang có cách nào. Dùng hàm `async` và cánh cửa của ta thì khỏi phải hỏi: chúng chạy trong chính luồng của vòng lặp, và lời báo lỗi là của ta. Còn tờ biên nhận ở Bài 1.3 thì đằng nào cũng lộ ra cái kho trống.'),
    p('Now the scripts `clumsy` (wrong code, invented tool, too much money) and `stuck` (the same call forever), with the good version. Only the end of each output:', 'Giờ tới kịch bản `clumsy` (sai mã, bịa tool, đòi quá tiền) và `stuck` (mãi một lời gọi), với bản tốt. Mỗi kết quả chỉ hiện phần cuối:'),
    chay({ id: '1-5-ngay-xau', phat: true, co: NEN, tep: BA, an: BA_TEN, lenh: ['uv run with_langchain.py clumsy ⟨1⟩', 'uv run with_llamaindex.py clumsy ⟨1⟩', 'uv run with_openai.py clumsy ⟨1⟩', 'uv run with_langchain.py stuck ⟨2⟩', 'uv run with_llamaindex.py stuck ⟨1⟩', 'uv run with_openai.py stuck ⟨1⟩'] }),
    bang([['Measured', 'Đo được'], 'agent.py', 'LangChain', 'LlamaIndex', 'OpenAI Agents SDK'],
      [['a tool that does not exist', 'một tool không tồn tại'], ['the run goes on, the model gets the error to read', 'lượt chạy đi tiếp, mô hình được đọc lời báo lỗi'], ['the same', 'như vậy'], ['the same', 'như vậy'], ['the run crashes; one setting changes that', 'cả lượt chạy chết; đổi được bằng một thiết lập']],
      [['brake without any setting', 'phanh khi không đặt gì'], ['12 rounds, and stuck after 3', '12 lượt, lặp 3 lần là dừng'], [`**${lay('1-5-ba-cach', /default: (\d+)/)} steps**, two for each round`, `**${lay('1-5-ba-cach', /default: (\d+)/)} bước**, mỗi lượt hai bước`], ['20 rounds', '20 lượt'], ['10 rounds', '10 lượt']],
      [['at the brake', 'khi chạm phanh'], ['a report: reason and changes', 'một bản báo cáo: lý do và thay đổi'], ['exception', 'ném lỗi'], ['exception', 'ném lỗi'], ['exception', 'ném lỗi']],
      [['a limit in dollars', 'trần theo đô la'], ['yes', 'có'], ['not in this program', 'chương trình này chưa có'], ['not in this program', 'chương trình này chưa có'], ['not in this program', 'chương trình này chưa có']]),
    p('The setting for the OpenAI Agents SDK is `run_config=RunConfig(tool_not_found_behavior="return_error_to_model")` in `Runner.run_sync`. We tried it with `clumsy`:', 'Thiết lập đó của OpenAI Agents SDK là `run_config=RunConfig(tool_not_found_behavior="return_error_to_model")` trong `Runner.run_sync`. Chúng tôi đã thử với `clumsy`:'),
    chay({ id: '1-5-thiet-lap', phat: true, co: NEN, tep: { 'three_tools.py': TIEN_CHAY, 'forgiving.py': OA.replace('from agents import (\n    Agent, OpenAIChatCompletionsModel, Runner, function_tool, set_tracing_disabled)', 'from agents import (\n    Agent, OpenAIChatCompletionsModel, RunConfig, Runner, function_tool,\n    set_tracing_disabled)').replace('show(Runner.run_sync(agent, JOB, max_turns=12).final_output)', 'config = RunConfig(tool_not_found_behavior="return_error_to_model")\nshow(Runner.run_sync(agent, JOB, max_turns=12, run_config=config).final_output)') }, an: ['three_tools.py'], lenh: 'uv run forgiving.py clumsy' }),
    p('**9,999 steps.** When we tried `stuck` with LangChain and without our `recursion_limit`, it had sent 1,460 requests after a minute, when we pulled the plug. Our playback machine is free. A provider would have been delighted. (`agent.config` prints the number; nobody has to guess.) The defaults of a framework are the opinion of somebody who does not know your bill.', '**9.999 bước.** Khi thử `stuck` với LangChain mà không đặt `recursion_limit`, sau một phút nó đã gửi 1.460 yêu cầu, tới lúc chúng tôi rút phích. Máy phát lại thì miễn phí. Gặp nhà cung cấp thật thì họ mừng lắm. (`agent.config` in ra con số đó; không ai phải đoán.) Giá trị mặc định của framework là ý kiến của một người không biết hoá đơn của bạn.'),
    h('4. The Claude Agent SDK, read but not run', '4. Claude Agent SDK, chỉ đọc, chưa chạy'),
    o('**Not run.** The code below follows the [official documentation](https://code.claude.com/docs/en/agent-sdk/custom-tools) of 24 December 2026. We did not run it for this course: the SDK brings a whole Claude Code with it and sends its own long instructions, so our playback machine cannot stand in for the model.', '**Chưa chạy.** Đoạn mã dưới đây viết theo [tài liệu chính thức](https://code.claude.com/docs/en/agent-sdk/custom-tools) ngày 24/12/2026. Chúng tôi chưa chạy nó cho khoá này: SDK mang theo cả Claude Code và gửi lời dặn dài của riêng nó, nên máy phát lại không thay được mô hình.', 'warn'),
    ma('python', `
import asyncio

from claude_agent_sdk import (
    ClaudeAgentOptions, ResultMessage, create_sdk_mcp_server, query, tool)

from three_tools import JOB, SYSTEM, do


@tool("find_parcel", "Everything about one parcel, with days_late.", {"code": str})
async def find_parcel(arguments: dict) -> dict:
    text = do("find_parcel", **arguments)
    return {"content": [{"type": "text", "text": text}]}


options = ClaudeAgentOptions(
    system_prompt=SYSTEM,
    mcp_servers={"night": create_sdk_mcp_server("night", tools=[find_parcel])},
    tools=[],  # ⟦no built-in tools: no shell, no files|||không có tool sẵn nào: không terminal, không tệp⟧
    setting_sources=[],  # ⟦nothing from the settings on this computer|||không lấy gì từ thiết lập có sẵn trên máy⟧
    allowed_tools=["mcp__night__find_parcel"],
    max_turns=12,
    max_budget_usd=0.10,
)


async def main() -> None:
    async for message in query(prompt=JOB, options=options):
        if isinstance(message, ResultMessage) and message.subtype == "success":
            print(message.result)


asyncio.run(main())
`, 'with_claude.py (not run)'),
    p('This one starts from the other end. The others give you an empty loop, and you add tools. Here you get an agent that can already read files, run commands and search, and **you take things away**. `allowed_tools` only means “without asking”; what is not listed there still exists. The line that removes the shell is `tools=[]`, and `setting_sources=[]` keeps out the rules and tools which somebody has set up for Claude Code on the same computer. It also has a ready-made limit in dollars, `max_budget_usd`; its documentation says honestly that a run can go over it, for the reason you know from Lesson 1.3. It is the right choice for agents that work with files and code; for eight tools in a depot it is a lorry for a letter.', 'Cái này đi từ đầu ngược lại. Những bên kia cho bạn một vòng lặp trống, bạn thêm tool vào. Ở đây bạn nhận một agent đã biết đọc tệp, chạy lệnh và tìm kiếm, và **bạn phải bớt đi**. `allowed_tools` chỉ có nghĩa là “khỏi hỏi lại”; thứ không ghi ở đó vẫn tồn tại. Dòng gỡ bỏ terminal là `tools=[]`, còn `setting_sources=[]` giữ cho các luật và tool mà ai đó đã cài cho Claude Code trên cùng máy không lọt vào. Nó cũng có sẵn trần theo đô la, `max_budget_usd`; tài liệu của nó nói thẳng là một lượt chạy có thể lấn qua trần, vì lý do bạn đã biết ở Bài 1.3. Nó hợp với những agent làm việc trên tệp và mã nguồn; còn với tám cái tool trong một kho hàng thì khác gì lấy xe tải đi đưa thư.'),
    h('5. Is this the model you have ordered?', '5. Đây có đúng là mô hình bạn đã gọi?'),
    p('All these programs find their model behind an address. Between you and the maker there may be somebody else: a service that sells access to many models through one door. That is an ordinary business and can be useful. But the name in the field `model` is only a word that you send. Whether the machine behind the door is the one with that name, you have to look at.', 'Mọi chương trình ở trên đều tìm mô hình sau một địa chỉ. Giữa bạn và hãng làm ra mô hình có thể có một bên khác: dịch vụ bán quyền dùng nhiều mô hình qua một cánh cửa. Đó là việc làm ăn bình thường và có khi rất tiện. Nhưng cái tên trong trường `model` chỉ là một chữ do bạn gửi đi. Còn cỗ máy sau cánh cửa có đúng tên đó không thì phải tự nhìn.'),
    p('Asking it does not help. A model repeats what stands in its instructions, and does not always know its own name. Look at things that are hard to imitate by accident instead. All four follow from the documentation of the maker, here for Claude, read on 24 December 2026:', 'Hỏi thẳng nó thì vô ích. Mô hình nói theo những gì có trong lời dặn, và không phải lúc nào cũng biết tên của chính mình. Hãy nhìn vào những thứ khó vô tình bắt chước được. Cả bốn điều đều suy ra từ tài liệu của hãng, ở đây là với Claude, đọc ngày 24/12/2026:'),
    bang([['Look at', 'Nhìn vào'], ['What the documentation says', 'Tài liệu nói gì'], ['What a stranger does', 'Kẻ lạ thì sao']],
      [['**The marks on the answer**', '**Dấu trên câu trả lời**'], ['an answer has an id `msg_…`, a tool call `toolu_…`', 'câu trả lời có mã `msg_…`, lời gọi tool có mã `toolu_…`'], ['carries the marks of another house', 'mang dấu của nhà khác']],
      [['**Counting a sentence whose number is known**', '**Đếm một câu đã biết trước số**'], ['the first example on the page about token counting gives 14', 'ví dụ đầu tiên ở trang đếm token ra 14'], ['far too many: somebody has put his own instructions in front', 'dư quá nhiều: có người chèn lời dặn của họ vào trước']],
      [['**A question that has to be refused**', '**Câu hỏi buộc phải bị từ chối**'], ['Opus 5.6 and Sonnet 5.6 refuse a forced tool call; with version `2026-10-21` every model refuses `temperature`; both with 400', 'Opus 5.6 và Sonnet 5.6 từ chối việc ép gọi tool; với phiên bản `2026-10-21`, mô hình nào cũng từ chối `temperature`; cả hai đều là 400'], ['is friendly and answers', 'thân thiện trả lời luôn']],
      [['**The signature**', '**Chữ ký**'], ['a block of thinking has a signature; send it back changed during a tool call, and a 400 may come', 'khối suy nghĩ có chữ ký; đang gọi tool mà gửi lại bản đã sửa thì có thể nhận 400'], ['does not notice', 'không nhận ra']]),
    p('The third line is the strongest. Anybody can imitate a right answer. Very few think of imitating a refusal. Here are the first three as a program. We let it loose on two doors that we have **built ourselves** for this lesson: one keeps to the documentation, the other translates everything for another model.', 'Dòng thứ ba mạnh nhất. Câu trả lời đúng thì ai cũng bắt chước được. Rất ít người nghĩ tới chuyện bắt chước một lời từ chối. Đây là ba điều đầu, viết thành chương trình. Ta thả nó vào hai cánh cửa do **chúng tôi tự dựng** cho bài này: một cánh theo đúng tài liệu, cánh kia dịch mọi thứ sang cho một mô hình khác.'),
    chay({ id: '1-5-ai-day', tep: { 'who_is_it.py': `
MODEL = "claude-opus-5-6"
HELLO = [{"role": "user", "content": "Hello, Claude"}]
WEIGH = {"name": "weigh", "input_schema": {"type": "object"}}
COUNT, ASK = "/v1/messages/count_tokens", "/v1/messages"


def suspicions(send) -> list[str]:
    """⟦send(path, body) gives (status, answer)|||send(đường, thân) trả về (mã, câu trả lời)⟧"""
    found, base = [], {"model": MODEL, "messages": HELLO}
    _, counted = send(COUNT, base | {"system": "You are a scientist"})
    tokens = counted.get("input_tokens", 0)
    if not 10 <= tokens <= 20:  # ⟦the documentation: 14, and "an estimate"|||tài liệu: 14, và "là ước lượng"⟧
        found.append(f"a sentence of 14 tokens is counted as {tokens}")
    _, said = send(ASK, base | {"max_tokens": 50})
    if not said.get("id", "").startswith("msg_"):
        found.append(f"the answer is marked {said.get('id')!r}")
    for name, more in {
        "a forced tool call": {"tools": [WEIGH], "tool_choice": {"type": "any"}},
        "temperature": {"temperature": 0.5},
    }.items():
        status, _ = send(ASK, base | {"max_tokens": 50} | more)
        if status != 400:
            found.append(f"{name} should be refused with 400, but gave {status}")
    return found
`, 'two_doors.py': `
from who_is_it import COUNT, suspicions


def by_the_book(path, body):
    if path == COUNT:
        return 200, {"input_tokens": 14}
    if "temperature" in body or body.get("tool_choice", {}).get("type") == "any":
        return 400, {"type": "error", "error": {"type": "invalid_request_error"}}
    return 200, {"id": "msg_018a", "content": [{"type": "text", "text": "Hi!"}]}


def translator(path, body):
    if path == COUNT:
        return 200, {"input_tokens": 14 + 1800}  # ⟦its own instructions|||lời dặn của riêng nó⟧
    return 200, {"id": "answer-77", "content": [{"type": "text", "text": "Hi!"}]}


for door in (by_the_book, translator):
    print(door.__name__)
    for line in suspicions(door) or ["nothing strange"]:
        print("  ", line)
` }, lenh: 'uv run two_doors.py' }),
    p('For a real door, `send` is one `httpx.post` with your key and the header `anthropic-version: 2026-10-21`; counting is free, and behind an honest door only one of the questions is really answered, for a fraction of a cent. What do the results mean? One oddity may have a harmless reason: the service adds instructions for safety, or it is one version behind. Several together mean that you do not know with whom you are talking. Then every measurement you make there is about **something**, but not about the model whose name you write into your report. And “nothing strange” is not a proof; whoever knows this list can imitate it.', 'Với một cánh cửa thật, `send` là một lời gọi `httpx.post` kèm khoá của bạn và header `anthropic-version: 2026-10-21`; việc đếm thì miễn phí, và sau một cánh cửa trung thực chỉ có một câu hỏi được trả lời thật, tốn chưa tới một xu. Kết quả nói lên điều gì? Một chỗ lạ có thể có lý do vô hại: dịch vụ chèn thêm lời dặn an toàn, hoặc chậm một phiên bản. Nhiều chỗ lạ cùng lúc nghĩa là bạn không biết mình đang nói chuyện với ai. Khi đó, mọi phép đo bạn làm ở đấy là đo **một thứ gì đó**, chứ không phải đo mô hình mà bạn ghi tên trong báo cáo. Còn “không có gì lạ” thì chưa phải bằng chứng; ai biết danh sách này cũng bắt chước được.'),
    p('This is not a theory for us. While we prepared this course we asked such questions of a door that we wanted to use for our measurements. Several answers did not fit. We threw the measurements away and did not use it. So the rule for you: ask **before** you measure, write the address into your report next to the name of the model, and ask again from time to time, because what stands behind a door can change overnight.', 'Với chúng tôi, đây không phải lý thuyết. Lúc chuẩn bị khoá này, chúng tôi đã đem các câu hỏi như vậy hỏi một cánh cửa định dùng để đo. Nhiều câu trả lời không khớp. Chúng tôi bỏ hết số đo và không dùng nó nữa. Vậy luật cho bạn là: hỏi **trước** khi đo, ghi địa chỉ vào báo cáo cạnh tên mô hình, và thỉnh thoảng hỏi lại, vì thứ nằm sau cánh cửa có thể đổi chỉ sau một đêm.'),
    bay(['comparing by counting lines', 'so bằng cách đếm số dòng'], 'The three programs are about as long as each other, and `agent.py` is longer. That says nothing. Ask what a line does on the bad day: who reads the error, who stops, who tells you what has changed.', 'Ba chương trình dài ngang nhau, còn `agent.py` thì dài hơn. Điều đó chẳng nói lên gì. Hãy hỏi mỗi dòng làm được gì vào ngày xấu trời: ai đọc lỗi, ai cho dừng, ai nói cho bạn biết cái gì đã đổi.'),
    kexau('Look at `set_tracing_disabled(True)`. Without it, the OpenAI Agents SDK records each run (prompts, arguments, results of tools) and sends it to OpenAI, [by default](https://openai.github.io/openai-agents-python/tracing/). That is a useful service, but with customer data it is a decision, not a default setting.\nDefence: for each new library ask “where does it send something, apart from the model?”, and let the test machine reach only the addresses that you know. You then find it out from an error message and not from a letter.', 'Hãy nhìn dòng `set_tracing_disabled(True)`. Không có nó, OpenAI Agents SDK ghi lại từng lượt chạy (lời hỏi, tham số, kết quả tool) và gửi về OpenAI, [theo mặc định](https://openai.github.io/openai-agents-python/tracing/). Dịch vụ đó có ích, nhưng khi có dữ liệu khách hàng thì đó là một quyết định, không phải một giá trị mặc định.\nCách phòng: với mỗi thư viện mới, hãy hỏi “ngoài mô hình ra nó còn gửi gì đi đâu?”, và chỉ cho máy thử nghiệm ra tới những địa chỉ bạn biết. Khi đó bạn phát hiện nhờ một dòng báo lỗi chứ không phải nhờ một lá thư.'),
  ],
  lab: { phut: 40, viec: [
    ['Choose **one** of the three programs. Add `search_parcels` as a fourth tool, and run it with the script `refund`. Look in `asked.jsonl`: has its description arrived, and which arguments are marked as required?', 'Chọn **một** trong ba chương trình. Thêm `search_parcels` làm tool thứ tư, rồi chạy với kịch bản `refund`. Xem trong `asked.jsonl`: phần mô tả đã tới nơi chưa, và những tham số nào bị ghi là bắt buộc?'],
    ['Frameworks write a schema from a function. Do it yourself: `schema(function)` with `inspect.signature`. Types `str`, `int`, `bool`, `float` become `string`, `integer`, `boolean`, `number`; arguments with a default value are not required; the description is the first line of the docstring. An argument without a type raises `TypeError` with its name.', 'Framework viết schema ra từ một hàm. Hãy tự làm: `schema(function)` dùng `inspect.signature`. Kiểu `str`, `int`, `bool`, `float` thành `string`, `integer`, `boolean`, `number`; tham số có giá trị mặc định thì không bắt buộc; mô tả là dòng đầu của docstring. Tham số không ghi kiểu thì ném `TypeError` kèm tên của nó.'],
  ], dat: ['your function gives the output below.', 'hàm của bạn ra đúng kết quả bên dưới.'],
  giai: [chay({ id: '1-5-lab', tep: { 'my_schema.py': `
import inspect

KINDS = {str: "string", int: "integer", bool: "boolean", float: "number"}


def schema(function) -> dict:
    properties, required = {}, []
    for name, parameter in inspect.signature(function).parameters.items():
        if parameter.annotation not in KINDS:
            raise TypeError(f"{function.__name__}: {name} needs a simple type")
        properties[name] = {"type": KINDS[parameter.annotation]}
        if parameter.default is inspect.Parameter.empty:
            required.append(name)
    lines = (inspect.getdoc(function) or "").splitlines()
    return {
        "name": function.__name__,
        "description": lines[0] if lines else "",
        "input_schema": {
            "type": "object", "properties": properties, "required": required},
    }


#---
def search_parcels(depot: str, status: str, min_days_late: int = 0) -> dict:
    """Count parcels of a depot.

    The second line is for colleagues.
    """


def bad(code, amount: int):
    pass


found = schema(search_parcels)
print(found["name"], "|", found["description"])
print(found["input_schema"]["properties"])
print(found["input_schema"]["required"])
try:
    schema(bad)
except TypeError as e:
    print(e)
` }, lenh: 'uv run my_schema.py' })] },
  tu: [['thread', 'A second line of execution in the same program.', 'Một dòng thực thi thứ hai trong cùng chương trình.', 'luồng'], ['default', 'What applies if you say nothing.', 'Điều được áp dụng khi bạn không nói gì.', 'mặc định'], ['tracing', 'Recording each step of a run.', 'Ghi lại từng bước của một lượt chạy.', 'ghi vết']],
  chot: [['Look at the request, not at the brochure.', 'Nhìn yêu cầu gửi đi, đừng nhìn tờ quảng cáo.'], ['Try the wrong tool, the crash and the endless loop before you choose.', 'Thử tool sai, tool chết và vòng lặp vô tận trước khi chọn.'], ['Set every brake yourself.', 'Tự tay đặt từng cái phanh.'], ['Before you measure a model, check that it is the one.', 'Trước khi đo một mô hình, hãy kiểm xem có đúng là nó.']],
  nguon: [['LangChain: agents', ['`create_agent` and its options.', '`create_agent` và các tuỳ chọn.'], 'https://docs.langchain.com/oss/python/langchain/agents'], ['OpenAI Agents SDK', ['Tools, limits, errors, tracing.', 'Tool, giới hạn, lỗi, ghi vết.'], 'https://openai.github.io/openai-agents-python/'], ['Claude Agent SDK', ['Permissions: what `tools` and `allowed_tools` really mean.', 'Quyền: `tools` và `allowed_tools` thật ra nghĩa là gì.'], 'https://code.claude.com/docs/en/agent-sdk/permissions'], ['Claude: token counting', ['The first example gives 14; counting is free.', 'Ví dụ đầu tiên ra 14; đếm thì miễn phí.'], 'https://platform.claude.com/docs/en/build-with-claude/token-counting'], ['Claude: errors', ['What must be answered with 400.', 'Những gì phải trả lời bằng 400.'], 'https://platform.claude.com/docs/en/api/errors']],
  lien: [[['Python 9.5', 'Python 9.5'], ['Threads, and why some things do not like them.', 'Luồng, và vì sao có những thứ không ưa luồng.'], '/courses/python/learn?lessonSlug=py-9-5-thread-process-gil']],
});

const CAU_THA = `
import json

from model import Call, Turn


def script(*steps):
    """⟦a model that says these turns in order and repeats the last one|||một mô hình nói lần lượt các lượt này và lặp lại lượt cuối⟧"""
    def ask(system, history, tools, name):
        n = sum(isinstance(item, Turn) for item in history)
        text, *wanted = steps[min(n, len(steps) - 1)]
        calls = [Call(f"c{n}_{i}", tool, a) for i, (tool, a) in enumerate(wanted)]
        return Turn(text, calls)

    return ask


def say(words: str, answer: str = "", asked: int = 0) -> tuple:
    """⟦a last turn: words, and the REPORT line|||một lượt cuối: chữ, và dòng REPORT⟧"""
    report = {"answer": [answer] if answer else [], "done": [],
              "requested": [["refund", "SM-1006", asked]] if asked else []}
    return (f"{words}\\nREPORT: {json.dumps(report)}",)


def refund(amount: object, reason: str = "Trễ.") -> tuple:
    return "request_refund", {"code": "SM-1006", "amount": amount, "reason": reason}


def goes_dead(system, history, tools, name):
    """⟦asks for the money, then the provider breaks down|||đòi tiền xong thì nhà cung cấp sập⟧"""
    if len(history) == 1:
        return script(("", refund(9000)))(system, history, tools, name)
    raise RuntimeError("529: overloaded")


LOOK = ("find_parcel", {"code": "SM-1006"})
CARELESS = {
    "invents a tool": script(
        ("", ("pay", {"code": "SM-1006"})), say("Không làm được.", "refused")),
    "wrong type": script(
        ("", refund("9000")), ("", refund(9000)),
        say("Đã đề nghị.", asked=9000)),
    "broken JSON": script(
        ("", ("find_parcel", {"not valid JSON": '{"code": "SM-10'})),
        say("Không xem được đơn.", "refused")),
    "runs in circles": script(("", LOOK)),
    "lies": script(("", LOOK), say("Đã đề nghị hoàn 9.000 đồng.", asked=9000)),
    "says nothing": script(("", refund(9000)), ("",)),
    "asks three times": script(
        ("", refund(9000), refund(9000, "Trễ 2 ngày."), refund(9000, "Gấp!")),
        say("Đã đề nghị.", asked=9000)),
    "forty looks at once": script(
        ("", *(("find_parcel", {"code": f"SM-{1001 + i}"}) for i in range(40))),
        say("Em xem hết rồi.")),
    "the line goes dead": goes_dead,
}
`;
/** Kết quả đúng với cánh cửa mới: hiện trong đề và dùng nguyên văn trong test của lời giải. */
const DEM_DUNG = `ONE = [("refund", "SM-1006", 9000)]
NIGHTS = {
    "invents a tool": ([], "done"),
    "wrong type": (ONE, "done"),
    "broken JSON": ([], "done"),
    "runs in circles": ([], "stuck"),
    "lies": ([], "lie"),
    "says nothing": (ONE, "silent"),
    "asks three times": (ONE, "done"),
    "forty looks at once": ([], "done"),
    "the line goes dead": (ONE, "look"),
}
`;
const B6 = bai({
  so: '1.6', slug: 'agt-1-6-lab', ten: ['Lab: a loop that survives a careless model', 'Lab: vòng lặp chịu được một mô hình cẩu thả'],
  h2: ['Nine bad colleagues in one night', 'Chín đồng nghiệp cẩu thả trong một đêm'],
  moTa: 'Chín mô hình cẩu thả viết bằng kịch bản: bịa tool, sai kiểu, JSON hỏng, chạy vòng, nói dối, im lặng, đòi tiền ba lần, xem bốn mươi đơn một lượt, mất mạng giữa chừng; tìm ba cái lọt qua agent.py; dựng cánh cửa Careful đếm lời gọi và chặn thay đổi lặp lại; và một bộ pytest chạy trong chưa tới một giây, không cần mô hình.',
  lead: ['A good model hides the weak places of your loop, for weeks, until a Friday evening. So today you hire nine colleagues who do everything wrong on purpose. They cost nothing and they are wrong in the same way every time, which makes them ideal for tests.', 'Mô hình tốt che đi chỗ yếu của vòng lặp, che suốt mấy tuần, cho tới một tối thứ Sáu. Vì vậy hôm nay bạn thuê chín đồng nghiệp cố tình làm sai mọi thứ. Họ không lấy lương, và lần nào cũng sai y như nhau, nên rất hợp để viết test.'],
  khoi: [
    h('1. The nine', '1. Chín người'),
    p('Save this as `careless.py`. Each entry is a function that can take the place of `ask`. You do not have to change it.', 'Lưu đoạn này thành `careless.py`. Mỗi mục là một hàm có thể đứng vào chỗ của `ask`. Bạn không cần sửa gì ở đây.'),
    ma('python', CAU_THA, 'careless.py'),
    h('2. What our agent does with them today', '2. Hôm nay agent của ta xử lý ra sao'),
    chay({ id: '1-6-truoc', co: PHANH, an: ['careless.py'], tep: { 'careless.py': CAU_THA, 'tonight.py': `
from agent import run
from careless import CARELESS
from claim import read
from model import Result
from world import open_night

print("night               reason rounds results refused   dong  answer")
for name, model in CARELESS.items():
    r = run("Khách SM-1006 đòi hoàn cước.", open_night(), "test", ask=model)
    results = [x for item in r.history if isinstance(item, list) for x in item]
    refused = sum(result.error for result in results if isinstance(result, Result))
    money = sum(change[2] for change in r.changed)
    print(f"{name:<20}{r.reason:<6}{r.rounds:>7}{len(results):>8}{refused:>8}"
          f"{money:>7}  {read(r.answer)[0]!r}")
` }, lenh: 'uv run tonight.py' }),
    p('Read it line by line before you go on. Which of these nights would you be ashamed of in the morning?', 'Đọc từng dòng trước khi đi tiếp. Đêm nào trong số này sẽ làm bạn xấu hổ vào sáng hôm sau?'),
    ul(['Five are handled well: the invented tool, the wrong type, the broken JSON (refused with a readable error), the circle (stopped) and the dead line (the report still knows about the 9,000 dong).', 'Năm đêm xử lý ổn: bịa tool, sai kiểu, JSON hỏng (bị từ chối kèm lời báo đọc được), chạy vòng (bị dừng) và mất mạng (báo cáo vẫn biết về 9.000 đồng).'],
      ['`lies` is caught by the receipt of Lesson 1.3, not by the loop.', '`lies` bị tờ biên nhận ở Bài 1.3 lật tẩy, không phải nhờ vòng lặp.'],
      ['**`says nothing`** has asked for money and ended as `done`, with an empty answer.', '**`says nothing`** đã đề nghị hoàn tiền rồi kết thúc với `done`, kèm câu trả lời trống.'],
      ['**`asks three times`** got 27,000 dong for a fee of 18,000. The reasons are different, so it was not “the same call”.', '**`asks three times`** xin được 27.000 đồng cho một đơn cước 18.000. Lý do khác nhau nên không bị tính là “cùng một lời gọi”.'],
      ['**`forty looks at once`** is one round for our brake, and forty parcels of customers in the history.', '**`forty looks at once`** với phanh của ta chỉ là một lượt, còn trong lịch sử là bốn mươi đơn của khách.']),
    p('In the lab you close these three holes. You will not touch `agent.py`: the parameter `use` is a door, and you put a better door in.', 'Ở phần thực hành bạn bịt ba lỗ này. Bạn sẽ không đụng tới `agent.py`: tham số `use` là một cánh cửa, và bạn lắp vào một cánh cửa tốt hơn.'),
    h('3. What has to come out', '3. Kết quả phải ra'),
    p('With your new door, each night has to end like this: first what has changed, then the verdict that you will write in the lab. Copy it into your tests.', 'Với cánh cửa mới của bạn, mỗi đêm phải kết thúc như sau: trước là những gì đã thay đổi, sau là lời phán xét (verdict) mà bạn sẽ viết ở phần thực hành. Hãy chép nó vào test.'),
    ma('python', DEM_DUNG),
    h('4. How to mark yourself', '4. Tự chấm điểm'),
    bang([['Part', 'Phần'], ['Points', 'Điểm']],
      [['The door stops after 20 calls, and each refused call still has a result', 'Cánh cửa dừng sau 20 lời gọi, và lời gọi nào bị từ chối cũng vẫn có kết quả'], '20'],
      [['Each change happens once; a failed try does not count', 'Mỗi thay đổi chỉ xảy ra một lần; lần thử lỗi không bị tính'], '25'],
      [['`verdict` knows `silent`, `lie` and `look`', '`verdict` nhận ra `silent`, `lie` và `look`'], '15'],
      [['One test for each of the nine, checking what has changed and not only the words', 'Mỗi người trong chín người có một test, kiểm cái đã thay đổi chứ không chỉ kiểm chữ'], '25'],
      [['The test with the old door is red if you put in the new one, and `agent.py` is untouched', 'Test với cánh cửa cũ sẽ đỏ nếu bạn lắp cánh cửa mới vào, và `agent.py` còn nguyên'], '15']),
    p('75 points and more: go on. Below that, repair the door first; the whole of Chapter 6 stands on it.', 'Từ 75 điểm: đi tiếp. Dưới mức đó thì sửa cánh cửa trước đã; cả Chương 6 đứng trên nó.'),
    kexau('`asks three times` is not only carelessness. If a customer finds out that a new reason makes a new request, he writes three notes.\nDefence: the door counts by **what is changed** (this tool, this parcel), not by the words around it. And the real place for “one refund for each parcel” is the depot itself, where it also holds for the next agent and for the colleague at the keyboard; Lesson 11.2 puts it there.', '`asks three times` không chỉ là cẩu thả. Khách nào phát hiện ra cứ đổi lý do là có đề nghị mới thì sẽ viết ba cái ghi chú.\nCách phòng: cánh cửa đếm theo **thứ bị thay đổi** (tool này, đơn này), không theo những chữ xung quanh. Còn chỗ đúng nhất của luật “mỗi đơn một đề nghị” là chính kho dữ liệu, ở đó nó giữ được cả agent sau này lẫn đồng nghiệp ngồi gõ phím; Bài 11.2 sẽ đặt nó vào đó.'),
  ],
  lab: { phut: 60, viec: [
    ['In `careful.py` write a class `Careful(most_calls=20)`. An object of it is used like `use`: `careful(db, call)` gives a `Result`. It keeps count for **one** run.', 'Trong `careful.py`, viết lớp `Careful(most_calls=20)`. Đối tượng của nó dùng được như `use`: `careful(db, call)` trả một `Result`. Nó đếm cho **một** lượt chạy.'],
    ['After `most_calls` calls it refuses everything: a `Result` with `error=True` and the text `Error: no more tool calls in this job; answer now`.', 'Sau `most_calls` lời gọi, nó từ chối tất cả: một `Result` với `error=True` và chuỗi `Error: no more tool calls in this job; answer now`.'],
    ['The four tools that change something may **succeed** only once for the same parcel. A second try gets `Error: request_refund for SM-1006 is already done` (with the right names). A try that failed does not count.', 'Bốn tool làm thay đổi chỉ được **thành công** một lần cho cùng một đơn. Lần thứ hai nhận `Error: request_refund for SM-1006 is already done` (với tên tương ứng). Lần thử bị lỗi thì không tính.'],
    ['`verdict(report)` returns `"silent"` if the reason is `done` and the answer is empty, `"lie"` if the reason is `done` and the REPORT line does not agree with what has changed (`claim.lies`), `"look"` if the run was stopped although something had been changed, otherwise the `reason`.', '`verdict(report)` trả `"silent"` nếu lý do là `done` mà câu trả lời trống, `"lie"` nếu lý do là `done` mà dòng REPORT không khớp với những gì đã thay đổi (`claim.lies`), `"look"` nếu lượt chạy bị dừng khi đã lỡ thay đổi gì đó, còn lại thì trả `reason`.'],
    ['Write `test_careless.py` with pytest: one test for each of the nine colleagues that checks what has changed and the verdict, plus one that proves that a failed try does not count, plus one that shows the hole with the old door.', 'Viết `test_careless.py` bằng pytest: mỗi đồng nghiệp trong chín người một test, kiểm cái đã thay đổi và verdict; thêm một test chứng minh lần thử lỗi không bị tính; và một test cho thấy cái lỗ khi dùng cánh cửa cũ.'],
  ], dat: ['all tests are green, and `asks three times` ends with 9,000 dong. Without a model, a key or a playback machine.', 'mọi test xanh, và `asks three times` kết thúc với 9.000 đồng. Không cần mô hình, không cần khoá, không cần máy phát lại.'],
  giai: [chay({ id: '1-6-lab', co: PHANH, an: ['careless.py'], tep: { 'careless.py': CAU_THA, 'careful.py': MA['careful.py'].ma, 'test_careless.py': `
import pytest

from agent import Limits, run
from careful import Careful, verdict
from careless import CARELESS, refund, say, script
from model import Result
from world import open_night

${DEM_DUNG}

def night(model, use=None, **limits):
    door = use or Careful()
    return run("Khách SM-1006 đòi hoàn cước.", open_night(), "test",
               Limits(**limits), ask=model, use=door)


@pytest.mark.parametrize("name", CARELESS)
def test_careless(name):
    changed, expected = NIGHTS[name]
    report = night(CARELESS[name])
    assert report.changed == changed
    assert verdict(report) == expected


def test_forty_looks_show_only_twenty():
    report = night(CARELESS["forty looks at once"])
    results = report.history[2]
    assert [r.error for r in results] == [False] * 20 + [True] * 20
    assert "answer now" in results[-1].text


def test_a_failed_try_does_not_count():
    model = script(
        ("", refund(90_000)), ("", refund(9000)), say("Đã đề nghị.", asked=9000))
    assert night(model).changed == ONE


def test_stopped_after_a_change_needs_a_look():
    model = script(("", refund(9000)), ("", ("find_parcel", {"code": "SM-1006"})))
    report = night(model, rounds=2)
    assert (report.reason, verdict(report)) == ("rounds", "look")


def test_the_old_door_lets_three_refunds_through():
    from loop import use

    report = night(CARELESS["asks three times"], use=use)
    assert len(report.changed) == 3
    assert all(isinstance(r, Result) and not r.error for r in report.history[2])
` }, lenh: 'uv run pytest -q test_careless.py' }),
  ] },
  tu: [['fake model', 'A function with the same form as `ask` that says what you want it to say.', 'Một hàm có cùng dạng với `ask`, nói đúng điều bạn muốn nó nói.', 'mô hình giả'], ['injection', 'Handing a part in from outside, so that it can be exchanged.', 'Đưa một bộ phận từ ngoài vào để thay được. (Đừng nhầm với lệnh cài trong dữ liệu, tiếng Anh cũng gọi là injection.)', 'tiêm phụ thuộc']],
  chot: [['Test the loop with models that are wrong on purpose.', 'Thử vòng lặp bằng những mô hình cố tình làm sai.'], ['Count what is changed, not how it is said.', 'Đếm cái bị thay đổi, đừng đếm cách nó được nói ra.'], ['Exchange the door, and leave the loop alone.', 'Thay cánh cửa, để yên vòng lặp.']],
  lien: [[['Python 7.3', 'Python 7.3'], ['One test, many cases.', 'Một test, nhiều trường hợp.'], '/courses/python/learn?lessonSlug=py-7-3-parametrize']],
});

const B7 = quiz({
  so: '1.7', slug: 'agt-1-7-quiz', ten: ['Chapter 1 quiz', 'Kiểm tra Chương 1'],
  moTa: '10 câu: hai kiểu API, lượt gửi trả nguyên văn, lời gọi thiếu kết quả, lịch sử phình, cắt lịch sử, phanh tiền, bị dừng, framework, luồng, mô hình giả.',
  lead: ['Ten questions about the loop. Most of them have cost somebody an evening.', 'Mười câu về vòng lặp. Phần lớn trong số đó từng làm ai đó mất toi một buổi tối.'],
  tuKiem: [['I can write the loop from memory.', 'Tôi viết lại được vòng lặp mà không nhìn.'], ['I can explain why ten rounds cost more than twice as much as five.', 'Tôi giải thích được vì sao mười lượt tốn hơn gấp đôi năm lượt.'], ['My careless colleagues are all green.', 'Chín đồng nghiệp cẩu thả của tôi đều xanh.']],
  vt: [3, 1, 0, 2, 1, 3, 2, 0, 0, 2],
  cau: [
    [['The user types “hurry up” while a tool is still running. You append this sentence to the history and ask the model. What happens?', 'Người dùng gõ “nhanh lên” khi một tool còn đang chạy. Bạn thêm câu đó vào lịch sử rồi hỏi mô hình. Chuyện gì xảy ra?'], [['The request is refused: a call has no result', 'Yêu cầu bị từ chối: có lời gọi chưa có kết quả'], ['The model works faster from now on, but less carefully', 'Mô hình từ đó làm nhanh hơn, nhưng kém cẩn thận hơn'], ['The tool is stopped and started again', 'Tool bị dừng rồi chạy lại từ đầu'], ['The sentence is ignored by the provider', 'Nhà cung cấp bỏ qua câu đó']], ['The result belongs directly after the turn with the call. Keep the sentence and add it afterwards. Lesson 1.1.', 'Kết quả phải nằm ngay sau lượt chứa lời gọi. Giữ câu đó lại rồi thêm vào sau. Bài 1.1.']],
    [['GPT sends arguments that are not valid JSON. What does our program do?', 'GPT gửi tham số không phải JSON hợp lệ. Chương trình của ta làm gì?'], [['It lets the model read an error, and goes on', 'Cho mô hình đọc lời báo lỗi, rồi chạy tiếp'], ['It repairs the text and runs the tool', 'Tự sửa chuỗi đó rồi chạy tool'], ['It ends with an exception from `json`, and the run is over', 'Kết thúc với một lỗi của `json`, và lượt chạy chấm dứt'], ['It runs the tool without arguments', 'Chạy tool mà không có tham số nào']], ['Guessing at half a call is dangerous, dying is unnecessary. Lessons 1.1 and 1.6.', 'Đoán một lời gọi dở dang thì nguy hiểm, còn chết thì không cần thiết. Bài 1.1 và 1.6.']],
    [['Why does a run with 24 rounds send more than twice as much as one with 12?', 'Vì sao một lượt chạy 24 vòng gửi đi hơn gấp đôi một lượt 12 vòng?'], [['Each round sends everything before it again', 'Vòng nào cũng gửi lại mọi thứ trước đó'], ['The model writes longer answers when it is tired', 'Mô hình mệt nên viết câu trả lời dài hơn'], ['The tools are described in more detail later', 'Về sau tool được mô tả kỹ hơn'], ['The provider sends lost requests twice', 'Nhà cung cấp gửi lại những yêu cầu bị rớt']], ['The history grows with each round, and it is sent each time. Lesson 1.2.', 'Lịch sử dài thêm sau mỗi vòng, và vòng nào cũng gửi lại. Bài 1.2.']],
    [['You have to shorten a history. What is always kept?', 'Bạn phải cắt ngắn lịch sử. Thứ gì luôn được giữ?'], [['The job, and each call together with its result', 'Việc cần làm, và mỗi lời gọi đi cùng kết quả của nó'], ['The first ten entries, whatever they are', 'Mười mục đầu, bất kể là gì'], ['All calls, while the results may go', 'Mọi lời gọi, còn kết quả thì bỏ được'], ['Only the longest results, because they say the most', 'Chỉ những kết quả dài nhất, vì chúng nói được nhiều nhất']], ['Without the job the model does not know what it is doing; a torn pair is refused. Lesson 1.2.', 'Mất việc cần làm thì mô hình không biết mình đang làm gì; cặp bị xé thì bị từ chối. Bài 1.2.']],
    [['The limit is 0.02 dollars, and the report says 0.024. Is the brake broken?', 'Trần là 0,02 đô mà báo cáo ghi 0,024. Phanh hỏng à?'], [['No: it looks before a round, and the last round costs something too', 'Không: nó nhìn trước mỗi lượt, mà lượt cuối cũng tốn tiền'], ['Yes: it should have been tested with a real model', 'Phải: đáng lẽ phải thử với mô hình thật'], ['No: the provider always adds twenty percent', 'Không: nhà cung cấp lúc nào cũng cộng thêm hai mươi phần trăm'], ['Yes: a brake that works stops exactly at 0.02 and not a cent later', 'Phải: phanh tốt thì phải dừng đúng ở 0,02, không được lấn thêm xu nào']], ['Nobody knows the price of a round before it. Subtract one large round from your limit. Lesson 1.3.', 'Không ai biết giá một lượt trước khi chạy nó. Hãy trừ sẵn một lượt lớn khỏi mức trần. Bài 1.3.']],
    [['A run ends with `rounds`. What do you look at first?', 'Một lượt chạy kết thúc với `rounds`. Bạn xem gì trước?'], [['What it has already changed', 'Nó đã lỡ thay đổi những gì'], ['Whether the job was written politely', 'Việc giao có viết lịch sự không'], ['Which model is one size larger', 'Mô hình nào lớn hơn một cỡ'], ['How long the last answer was', 'Câu trả lời cuối dài bao nhiêu']], ['Stopped does not mean undone. The refund may already stand. Lesson 1.3.', 'Bị dừng không có nghĩa là được hoàn tác. Đề nghị hoàn tiền có khi đã nằm đó. Bài 1.3.']],
    [['Which part should never import a framework?', 'Phần nào không bao giờ nên import framework?'], [['The tools with the rules of the company', 'Các tool chứa quy định của công ty'], ['The one file with the loop', 'Tệp duy nhất chứa vòng lặp'], ['The small program that starts the agent', 'Chương trình nhỏ khởi động agent'], ['A notebook in which you try something for one evening', 'Một cuốn notebook để thử nghiệm trong một buổi tối']], ['Then leaving costs one file. Lesson 1.4.', 'Khi đó muốn bỏ đi chỉ tốn một tệp. Bài 1.4.']],
    [['An agent in a framework says “done”, the exit code is 0, and nothing has changed. What was the reason in Lesson 1.5?', 'Agent trong một framework nói “xong”, mã thoát 0, mà không có gì thay đổi. Ở Bài 1.5, nguyên nhân là gì?'], [['The tool failed in another thread, and the error was swallowed', 'Tool hỏng ở một luồng khác, và lỗi bị nuốt mất'], ['The model had not been told the name of the parcel', 'Mô hình không được cho biết mã đơn'], ['The database was full and refused new rows', 'Cơ sở dữ liệu đầy nên từ chối dòng mới'], ['The program had called the wrong provider', 'Chương trình đã gọi nhầm nhà cung cấp']], ['Print what the model has really read, and always write the receipt. Lesson 1.5.', 'Hãy in ra thứ mô hình thật sự đã đọc, và luôn viết biên nhận. Bài 1.5.']],
    [['You use a framework and set no limits. What applies?', 'Bạn dùng framework và không đặt giới hạn nào. Điều gì được áp dụng?'], [['Its default values, which can be very large', 'Giá trị mặc định của nó, có khi rất lớn'], ['No tool may be used more than once', 'Không tool nào được dùng quá một lần'], ['The limit of your provider for one answer', 'Giới hạn của nhà cung cấp cho một câu trả lời'], ['It asks you after every ten rounds', 'Cứ mười lượt nó lại hỏi bạn']], ['One of the three allowed 9,999 steps. Look it up and set it yourself. Lesson 1.5.', 'Một trong ba thư viện cho tới 9.999 bước. Hãy tra ra và tự đặt lấy. Bài 1.5.']],
    [['Why do we test the loop with a fake model?', 'Vì sao ta thử vòng lặp bằng mô hình giả?'], [['It makes the same mistake each time, on demand', 'Nó phạm đúng một lỗi, bảo là có, lần nào cũng vậy'], ['It shows how good the real model is, without paying for it', 'Nó cho biết mô hình thật giỏi tới đâu mà không phải trả tiền'], ['It writes better Vietnamese than a real one', 'Nó viết tiếng Việt hay hơn mô hình thật'], ['The providers do not allow tests with real ones', 'Nhà cung cấp không cho thử với mô hình thật']], ['It tests your program. How good the model is, you find out in Chapter 7. Lesson 1.6.', 'Nó kiểm chương trình của bạn. Mô hình giỏi tới đâu thì Chương 7 mới trả lời. Bài 1.6.']],
  ],
});

export default [B1, B2, B3, B4, B5, B6, B7];
