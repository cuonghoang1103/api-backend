/** 4.5 — Pydantic ở cửa vào. */
import { ham, modun } from './_py.mjs';

const SP = `from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError, field_validator


class Product(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    sku: str = Field(pattern=r"^SP-[0-9]+$")
    name: str = Field(min_length=1, max_length=40)
    price: int = Field(ge=0)
    unit: Literal["piece", "box"] = "piece"

    @field_validator("price", mode="before")
    @classmethod
    def thousands(cls, value):
        """'45.000' -> 45000, but '4.5' is refused by the check of int"""
        if isinstance(value, str):
            first, *groups = value.strip().split(".")
            if all(len(g) == 3 for g in groups):
                return "".join([first, *groups])
        return value


def load(rows):
    good, bad = [], {}
    for number, row in enumerate(rows, start=1):
        try:
            good.append(Product.model_validate(row))
        except ValidationError as e:
            bad[number] = sorted({err["loc"][0] for err in e.errors()})
    return good, bad
`;
const D1 = ham({
  ten: ['A price list from a stranger', 'Bảng giá của một người lạ'], kho: 'MEDIUM', phut: 22,
  mo: ['The supplier sends rows of a price list as dicts, everything as text. Describe a valid product as a Pydantic model, and tell the supplier exactly which row and which field to correct.', 'Nhà cung cấp gửi các dòng bảng giá dưới dạng dict, cái gì cũng là chuỗi. Hãy mô tả một sản phẩm hợp lệ bằng model Pydantic, và nói cho họ biết chính xác dòng nào, trường nào phải sửa.'],
  yeu: [['Model `Product`: `sku` such as `SP-12` (digits after `SP-`), `name` 1 to 40 characters, `price` a whole number from 0, `unit` either `piece` or `box`, `piece` if it is missing.', 'Model `Product`: `sku` dạng `SP-12` (chữ số sau `SP-`), `name` từ 1 tới 40 ký tự, `price` là số nguyên từ 0, `unit` là `piece` hoặc `box`, thiếu thì là `piece`.'], ['Spaces around texts are removed. Additional fields are refused.', 'Dấu cách quanh chuỗi được bỏ đi. Trường thừa bị từ chối.'], ['`price` also understands `45.000` and `1.250.000`; `4.5` and `45.0000` are refused.', '`price` hiểu cả `45.000` và `1.250.000`; còn `4.5` và `45.0000` thì từ chối.'], ['`load(rows)` returns `(good, bad)`: the valid products, and a dict row number (from 1) → sorted list of the wrong fields.', '`load(rows)` trả về `(good, bad)`: các sản phẩm hợp lệ, và dict số dòng (từ 1) → list các trường sai, đã sắp.']],
  dau: `from pydantic import BaseModel


class Product(BaseModel):
    sku: str
    name: str
    price: int


def load(rows):
    return [Product.model_validate(row) for row in rows], {}
`,
  giai: SP, can: ['pydantic'],
  ca: [['([p.price for p in good], [p.unit for p in good], bad)', null, { truoc: 'good, bad = load([{"sku": "SP-1", "name": "tea", "price": "45.000"}, {"sku": "SP-2", "name": "ink", "price": 9000, "unit": "box"}])', mong: "([45000, 9000], ['piece', 'box'], {})" }], ['load([{"sku": "12", "name": "", "price": "-1"}])[1]', ['every wrong field is named', 'nêu đủ mọi trường sai'], { mong: "{1: ['name', 'price', 'sku']}" }], ['load([{"sku": "SP-1", "name": "tea", "price": 1}, {"sku": "SP-1", "name": "tea"}, {"sku": "SP-1", "name": "tea", "price": 1, "unit": "kg"}, {"sku": "SP-1", "name": "tea", "price": 1, "admin": True}])[1]', ['missing, unknown value, additional field', 'thiếu, giá trị lạ, trường thừa'], { mong: "{2: ['price'], 3: ['unit'], 4: ['admin']}" }], ['[load([{"sku": "SP-1", "name": "x", "price": p}])[1] for p in ("4.5", "45.0000", "abc", "")]', ['prices that must be refused', 'những giá phải từ chối']], ['[load([{"sku": "SP-1", "name": "x", "price": p}])[0][0].price for p in ("1.250.000", " 7 ", "0", 0)]', ['prices that are fine', 'những giá hợp lệ']], ['(good[0].name, good[0].sku, load([{"sku": "SP-1", "name": "   ", "price": 1}])[1])', ['spaces', 'dấu cách'], { truoc: 'good, _ = load([{"sku": " SP-7 ", "name": "  green tea ", "price": 1}])' }], ['[len(load([{"sku": s, "name": n, "price": 1}])[0]) for s, n in (("SP-1", "a" * 40), ("SP-1", "a" * 41), ("SP-", "a"), ("SP-1x", "a"), ("xSP-1", "a"))]', ['the borders of name and sku', 'ranh giới của name và sku']]],
  an: 4,
  goiY: [['`Field(pattern=…)`, `Field(min_length=…, max_length=…)`, `Field(ge=0)`, `Literal[…]` cover most of the rules.', '`Field(pattern=…)`, `Field(min_length=…, max_length=…)`, `Field(ge=0)`, `Literal[…]` lo được phần lớn luật.'], ['A validator with `mode="before"` may turn `"45.000"` into `"45000"` and leave everything else as it is.', 'Validator `mode="before"` có thể đổi `"45.000"` thành `"45000"` và để nguyên mọi thứ khác.'], ['`err["loc"][0]` is the name of the field; a set removes repetitions.', '`err["loc"][0]` là tên trường; dùng set để bỏ lặp.']],
  loi: [['Removing all points from the price: `4.5` becomes 45.', 'Bỏ hết dấu chấm trong giá: `4.5` thành 45.'], ['A pattern without `$`: `SP-1x` is accepted.', 'Mẫu thiếu `$`: `SP-1x` vẫn lọt.'], ['Forgetting `extra="forbid"`: unknown fields then disappear without a word.', 'Quên `extra="forbid"`: trường lạ biến mất mà không ai hay.']],
  gt: ['The model is the contract, readable for people who do not program. Everything behind `load` may trust the products, and the supplier gets row and field instead of “file is broken”.', 'Model chính là bản hợp đồng, người không lập trình cũng đọc được. Mọi thứ sau `load` được phép tin các sản phẩm, còn nhà cung cấp nhận được số dòng và tên trường thay vì câu “tệp hỏng”.'],
  kn: ['pydantic', 'Field', 'validator', 'ValidationError'],
  sai: [['bỏ hết dấu chấm', SP.replace('            if all(len(g) == 3 for g in groups):\n                return', '            if True:\n                return')], ['không forbid', SP.replace('extra="forbid", ', '')], ['mẫu thiếu $', SP.replace('[0-9]+$"', '[0-9]+"')], ['không cắt dấu cách', SP.replace(', str_strip_whitespace=True', '')], ['đếm dòng từ 0', SP.replace('start=1', 'start=0')], ['chỉ báo lỗi đầu', SP.replace('sorted({err["loc"][0] for err in e.errors()})', '[e.errors()[0]["loc"][0]]')], ['max 39', SP.replace('max_length=40', 'max_length=39')]],
  dung: [['dùng re', `import re\nfrom typing import Annotated, Literal\n\nfrom pydantic import BaseModel, BeforeValidator, Field, ValidationError\n\n\ndef vnd(v):\n    if isinstance(v, str) and re.fullmatch(r"\\s*[0-9]{1,3}(\\.[0-9]{3})+\\s*", v):\n        return v.replace(".", "")\n    return v\n\n\nclass Product(BaseModel, extra="forbid", str_strip_whitespace=True):\n    sku: str = Field(pattern=r"^SP-[0-9]+$")\n    name: str = Field(min_length=1, max_length=40)\n    price: Annotated[int, BeforeValidator(vnd), Field(ge=0)]\n    unit: Literal["piece", "box"] = "piece"\n\n\ndef load(rows):\n    good, bad = [], {}\n    for i, row in enumerate(rows):\n        try:\n            good.append(Product(**row))\n        except ValidationError as e:\n            bad[i + 1] = sorted(set(x["loc"][0] for x in e.errors()))\n    return good, bad\n`]],
});

const AI = `from typing import Literal

from pydantic import BaseModel, Field, ValidationError


class Ticket(BaseModel):
    topic: Literal["delivery", "payment", "other"]
    urgent: bool
    order: str | None = Field(default=None, pattern=r"^SM-[0-9]+$")
    summary: str = Field(min_length=1, max_length=120)


def json_part(reply):
    """models like to talk: 'Sure! \`\`\`json {...} \`\`\`' -> the part from { to }"""
    start, end = reply.find("{"), reply.rfind("}")
    return reply[start:end + 1] if 0 <= start < end else reply


def read_ticket(ask, text, attempts=3):
    question, problem = text, None
    for _ in range(attempts):
        reply = ask(question)
        try:
            return Ticket.model_validate_json(json_part(reply))
        except ValidationError as e:
            wrong = []
            for err in e.errors():
                field = err["loc"][0] if err["loc"] else "json"
                wrong.append(f"{field}: {err['type']}")
            problem = "; ".join(wrong)
            question = f"{text}\\nYour last answer was wrong ({problem}). JSON only."
    raise ValueError(f"no valid answer after {attempts} attempts: {problem}")
`;
const D2 = ham({
  ten: ['Check what the AI answered, and ask again', 'Kiểm câu trả lời của AI, sai thì hỏi lại'], kho: 'HARD', phut: 28,
  mo: ['A language model sorts customer messages into tickets. Mostly it answers with correct JSON, sometimes with friendly words around it, sometimes with a topic of its own invention. Never trust it, always check, ask again with the reason, and give up after some attempts. `ask(question)` stands for the call to the model.', 'Một mô hình ngôn ngữ phân loại tin nhắn của khách thành phiếu. Phần lớn nó trả lời đúng JSON, có khi kèm vài câu xã giao, có khi bịa ra một chủ đề mới. Đừng bao giờ tin ngay: luôn kiểm, sai thì hỏi lại kèm lý do, và bỏ cuộc sau vài lần. `ask(question)` thay cho lời gọi tới mô hình.'],
  yeu: [['Model `Ticket`: `topic` is `delivery`, `payment` or `other`; `urgent` is a bool; `order` is a code such as `SM-12` or missing or null; `summary` has 1 to 120 characters.', 'Model `Ticket`: `topic` là `delivery`, `payment` hoặc `other`; `urgent` là bool; `order` là mã kiểu `SM-12`, hoặc thiếu, hoặc null; `summary` dài 1 tới 120 ký tự.'], ['`read_ticket(ask, text, attempts=3)` calls `ask(text)`, takes the part from the first `{` to the last `}`, checks it and returns a `Ticket`.', '`read_ticket(ask, text, attempts=3)` gọi `ask(text)`, lấy phần từ `{` đầu tiên tới `}` cuối cùng, kiểm rồi trả về một `Ticket`.'], ['After a wrong answer it asks again. The new question contains the original text **and** the names of the fields that were wrong in the last answer.', 'Trả lời sai thì hỏi lại. Câu hỏi mới gồm nội dung gốc **và** tên các trường bị sai trong câu trả lời gần nhất.'], ['After `attempts` wrong answers it raises a `ValueError` that names the number of attempts. `ask` is never called more often.', 'Sau `attempts` lần trả lời sai thì ném `ValueError` có nêu số lần đã thử. Không bao giờ gọi `ask` nhiều hơn thế.']],
  dau: `from pydantic import BaseModel


class Ticket(BaseModel):
    topic: str
    urgent: bool
    order: str | None = None
    summary: str


def read_ticket(ask, text, attempts=3):
    return Ticket.model_validate_json(ask(text))
`,
  giai: AI, can: ['pydantic'],
  tepDe: { 'fake_ai.py': `class FakeAI:
    """answers with the given texts, one after the other, and writes down the questions"""

    def __init__(self, *answers):
        self.answers, self.questions = list(answers), []

    def __call__(self, question):
        self.questions.append(question)
        return self.answers[min(len(self.questions), len(self.answers)) - 1]


GOOD = '{"topic": "delivery", "urgent": true, "order": "SM-12", "summary": "Parcel is late"}'
` },
  ca: [['(t.topic, t.urgent, t.order, t.summary)', null, { truoc: 'from fake_ai import *\nt = read_ticket(FakeAI(GOOD), "where is SM-12?")', mong: "('delivery', True, 'SM-12', 'Parcel is late')" }], ['read_ticket(FakeAI("Sure! Here it is:\\n" + GOOD + "\\nAnything else?"), "x").topic', ['friendly words around the JSON', 'JSON có kèm lời xã giao'], { truoc: 'from fake_ai import *', mong: "'delivery'" }], ['(t.topic, len(ai.questions), "where?" in ai.questions[1], "topic" in ai.questions[1])', ['the second attempt names the wrong field', 'lần hai nêu tên trường sai'], { truoc: 'from fake_ai import *\nai = FakeAI(GOOD.replace("delivery", "logistics"), GOOD)\nt = read_ticket(ai, "where?")', mong: "('delivery', 2, True, True)" }], ['read_ticket(FakeAI("I do not know"), "x")', ['never a valid answer', 'không lần nào hợp lệ'], { truoc: 'from fake_ai import *', nem: 'ValueError', chua: '3' }], ['(len(ai.questions), failed)', ['not one call more than allowed', 'không gọi thừa lần nào'], { truoc: 'from fake_ai import *\nai = FakeAI("{}")\ntry:\n    read_ticket(ai, "x", attempts=2)\n    failed = False\nexcept ValueError:\n    failed = True' }], ['[read_ticket(FakeAI(a), "x").order for a in (GOOD.replace(\'"SM-12"\', "null"), GOOD.replace(\'"order": "SM-12", \', ""))]', ['an order may be missing', 'được phép thiếu mã đơn'], { truoc: 'from fake_ai import *' }], ['bad', ['answers that must not pass', 'những câu trả lời không được lọt'], { truoc: 'from fake_ai import *\nbad = []\nfor a in (GOOD.replace("SM-12", "12"), GOOD.replace("Parcel is late", ""), GOOD.replace("Parcel is late", "x" * 121), GOOD.replace("true", \'"maybe"\'), "}{", "[1, 2]"):\n    try:\n        bad.append(read_ticket(FakeAI(a), "x", attempts=1).topic)\n    except ValueError:\n        bad.append("refused")' }], ['("urgent" in ai.questions[2], "topic" in ai.questions[2])', ['the reason belongs to the last answer', 'lý do thuộc về câu trả lời gần nhất'], { truoc: 'from fake_ai import *\nai = FakeAI(GOOD.replace("delivery", "logistics"), GOOD.replace("true", \'"maybe"\'), GOOD)\nread_ticket(ai, "where?")' }]],
  an: 4,
  goiY: [['`reply.find("{")` and `reply.rfind("}")` give the borders of the JSON.', '`reply.find("{")` và `reply.rfind("}")` cho hai đầu của phần JSON.'], ['`model_validate_json` raises a `ValidationError` for broken JSON, too: one `except` is enough.', 'JSON hỏng thì `model_validate_json` cũng ném `ValidationError`: chỉ cần một `except`.'], ['Build the next question from the original text and `e.errors()`.', 'Dựng câu hỏi kế tiếp từ nội dung gốc và `e.errors()`.']],
  loi: [['Repairing the answer yourself (`logistics` → `delivery`): then you are guessing instead of the model.', 'Tự sửa câu trả lời (`logistics` → `delivery`): khi đó là bạn đoán thay mô hình.'], ['Asking again without the reason: the model repeats its mistake.', 'Hỏi lại mà không nêu lý do: mô hình lặp lại lỗi cũ.'], ['A loop without a limit: every attempt costs money.', 'Vòng lặp không giới hạn: lần thử nào cũng tốn tiền.']],
  gt: ['Describe, check, ask again with the reason, stop after a limit: this loop is in every serious AI program. `ask` is passed in, so the whole logic can be tested without a network and without costs. The LLM Apps course continues here with real calls.', 'Mô tả, kiểm, hỏi lại kèm lý do, dừng ở giới hạn: chương trình AI nghiêm túc nào cũng có vòng lặp này. `ask` được truyền từ ngoài vào nên thử được toàn bộ phần xử lý mà không cần mạng, không tốn tiền. Khoá LLM Apps tiếp tục từ đây bằng lời gọi thật.'],
  kn: ['pydantic', 'structured output', 'retry'],
  sai: [['không nêu lý do', AI.replace(' ({problem})', '')], ['không lấy phần JSON', AI.replace('json_part(reply))', 'reply)')], ['thử thừa một lần', AI.replace('range(attempts)', 'range(attempts + 1)')], ['quên giới hạn tóm tắt', AI.replace('min_length=1, max_length=120', 'min_length=1')], ['mất nội dung gốc', AI.replace('question = f"{text}\\n', 'question = f"')], ['mã đơn bắt buộc', AI.replace('order: str | None = Field(default=None, ', 'order: str = Field(')], ['cộng dồn câu hỏi cũ', AI.replace('question = f"{text}\\n', 'question = f"{question}\\n')]],
  dung: [['đệ quy, lấy JSON bằng tách chuỗi', `from typing import Literal, Optional\n\nfrom pydantic import BaseModel, Field\n\n\nclass Ticket(BaseModel):\n    topic: Literal["delivery", "payment", "other"]\n    urgent: bool\n    order: Optional[str] = Field(None, pattern=r"^SM-\\d+$")\n    summary: str = Field(..., min_length=1, max_length=120)\n\n\ndef read_ticket(ask, text, attempts=3):\n    note = ""\n    for n in range(1, attempts + 1):\n        answer = ask(text + note)\n        body = "{" + answer.partition("{")[2].rpartition("}")[0] + "}"\n        try:\n            return Ticket.model_validate_json(body)\n        except ValueError as e:\n            fields = sorted({str(x["loc"][0]) if x["loc"] else "JSON" for x in e.errors()})\n            note = "\\nPlease correct: " + ", ".join(fields)\n    raise ValueError(f"gave up after {attempts} attempts")\n`]],
});
export default modun('py-4-5-pydantic', '4.5 Pydantic at the entrance', [D1, D2]);
