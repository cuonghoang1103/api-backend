/** 4.6 — lab: hoàn tiền cần hai người duyệt. */
import { ham, modun } from './_py.mjs';

const GIAI = `from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, ValidationError

BIG = 1_000_000


class Event(BaseModel):
    model_config = ConfigDict(extra="forbid")
    refund: str = Field(pattern=r"^RF-[0-9]+$")
    action: Literal["request", "approve", "reject", "pay"]
    by: str = Field(min_length=1)
    amount: int | None = Field(default=None, gt=0)


class NotAllowed(Exception):
    pass


class Refund:
    def __init__(self, code, by, amount):
        self.code, self.by, self.amount = code, by, amount
        self.approved_by = []
        self.end = None                       # "rejected" or "paid"

    @property
    def needed(self):
        return 2 if self.amount > BIG else 1

    @property
    def state(self):
        if self.end:
            return self.end
        return "approved" if len(self.approved_by) >= self.needed else "requested"

    def _check(self, *states):
        if self.state not in states:
            raise NotAllowed(f"not possible, the refund is {self.state}")

    def approve(self, by):
        self._check("requested")
        if by == self.by:
            raise NotAllowed("nobody approves his own request")
        if by in self.approved_by:
            raise NotAllowed("the second approval must come from somebody else")
        self.approved_by.append(by)

    def reject(self, by):
        self._check("requested", "approved")
        self.end = "rejected"

    def pay(self, by):
        self._check("approved")
        self.end = "paid"


def process(lines):
    refunds, problems = {}, []
    for number, line in enumerate(lines, start=1):
        try:
            event = Event.model_validate_json(line)
            if event.action == "request":
                if event.refund in refunds:
                    raise NotAllowed("exists already")
                if event.amount is None:
                    raise NotAllowed("a request needs an amount")
                refunds[event.refund] = Refund(event.refund, event.by, event.amount)
            elif event.refund not in refunds:
                raise NotAllowed("unknown refund")
            else:
                refund = refunds[event.refund]
                steps = {
                    "approve": refund.approve,
                    "reject": refund.reject,
                    "pay": refund.pay,
                }
                steps[event.action](event.by)
        except (ValidationError, NotAllowed):
            problems.append(number)
    return {code: r.state for code, r in refunds.items()}, problems
`;
const SOAN = GIAI;
const T = `def ev(refund, action, by, amount=None, **more):
    import json
    row = {"refund": refund, "action": action, "by": by, **more}
    if amount is not None:
        row["amount"] = amount
    return json.dumps(row)
`;
const L = (...ds) => `${T}lines = [${ds.join(', ')}]`;
const D1 = ham({
  ten: ['Refunds need two pairs of eyes', 'Hoàn tiền phải có hai người xem'], kho: 'HARD', phut: 60, dang: 'lab',
  mo: ['Money leaves the company only when the rules are kept, no matter who is in a hurry. The events arrive as JSON lines from a chat bot. Build the entrance (Pydantic), the core (a class that keeps the rules) and the loop that never stops at a bad line.', 'Tiền chỉ ra khỏi công ty khi đúng luật, bất kể ai đang vội. Các sự kiện tới dưới dạng dòng JSON từ một chat bot. Hãy dựng cửa vào (Pydantic), phần lõi (class giữ luật) và vòng lặp không bao giờ dừng ở dòng hỏng.'],
  yeu: [['An event is `{"refund": "RF-1", "action": "request", "by": "lan", "amount": 200000}`. Actions: `request`, `approve`, `reject`, `pay`. The amount is a whole number above 0; it may be missing for all actions except `request`. Codes look like `RF-1`, `by` is not empty, additional fields are refused.', 'Một sự kiện là `{"refund": "RF-1", "action": "request", "by": "lan", "amount": 200000}`. Hành động: `request`, `approve`, `reject`, `pay`. Số tiền là số nguyên lớn hơn 0; được phép thiếu ở mọi hành động trừ `request`. Mã có dạng `RF-1`, `by` không rỗng, trường thừa bị từ chối.'], ['`requested` → `approved` after one approval; above 1,000,000 after **two** approvals by different people. Nobody approves a request of his own.', '`requested` → `approved` sau một lượt duyệt; trên 1.000.000 thì sau **hai** lượt duyệt của hai người khác nhau. Không ai được duyệt yêu cầu của chính mình.'], ['Only an approved refund can be paid. A requested or approved one can be rejected. `paid` and `rejected` are final. An approval of an already approved refund is refused.', 'Chỉ khoản đã duyệt mới được trả (`pay`). Khoản đang chờ hoặc đã duyệt thì từ chối được. `paid` và `rejected` là trạng thái cuối. Duyệt một khoản đã duyệt xong thì bị từ chối.'], ['A second request with the same code and actions on unknown codes are refused.', 'Yêu cầu thứ hai trùng mã, và hành động trên mã không tồn tại đều bị từ chối.'], ['`process(lines)` returns `(states, problems)`: a dict code → state, and the numbers of the refused lines (from 1). A refused line changes nothing.', '`process(lines)` trả về `(states, problems)`: dict mã → trạng thái, và số thứ tự các dòng bị từ chối (từ 1). Dòng bị từ chối không thay đổi gì.']],
  dau: `from pydantic import BaseModel


class Event(BaseModel):
    refund: str
    action: str
    by: str
    amount: int | None = None


class Refund:
    def __init__(self, code, by, amount):
        self.code, self.by, self.amount = code, by, amount
        self.state = "requested"


def process(lines):
    refunds, problems = {}, []
    for number, line in enumerate(lines, start=1):
        event = Event.model_validate_json(line)
        refunds[event.refund] = Refund(event.refund, event.by, event.amount)
    return {code: r.state for code, r in refunds.items()}, problems
`,
  giai: SOAN, can: ['pydantic'],
  ca: [
    ['process(lines)', ['request, approve, pay', 'yêu cầu, duyệt, trả'], { truoc: L('ev("RF-1", "request", "lan", 200_000)', 'ev("RF-1", "approve", "minh")', 'ev("RF-1", "pay", "hoa")', 'ev("RF-2", "request", "lan", 50_000)'), mong: "({'RF-1': 'paid', 'RF-2': 'requested'}, [])" }],
    ['process(lines)', ['above 1,000,000: two different people', 'trên 1.000.000: hai người khác nhau'], { truoc: L('ev("RF-1", "request", "lan", 1_000_001)', 'ev("RF-1", "approve", "minh")', 'ev("RF-1", "pay", "hoa")', 'ev("RF-1", "approve", "minh")', 'ev("RF-1", "approve", "hoa")'), mong: "({'RF-1': 'approved'}, [3, 4])" }],
    ['process(lines)', ['bad lines do not stop anything', 'dòng hỏng không làm dừng gì'], { truoc: L('"not json"', 'ev("RF-1", "request", "lan")', 'ev("RF-9", "approve", "minh")', 'ev("RF-1", "request", "lan", 5)', 'ev("RF-1", "delete", "lan")'), mong: "({'RF-1': 'requested'}, [1, 2, 3, 5])" }],
    ['process(lines)', ['nobody approves his own request', 'không ai duyệt yêu cầu của mình'], { truoc: L('ev("RF-1", "request", "lan", 5)', 'ev("RF-1", "approve", "lan")', 'ev("RF-1", "pay", "minh")') }],
    ['process(lines)', ['exactly 1,000,000 needs one', 'đúng 1.000.000 chỉ cần một'], { truoc: L('ev("RF-1", "request", "lan", 1_000_000)', 'ev("RF-1", "approve", "minh")') }],
    ['process(lines)', ['final states', 'trạng thái cuối'], { truoc: L('ev("RF-1", "request", "a", 5)', 'ev("RF-1", "approve", "b")', 'ev("RF-1", "pay", "c")', 'ev("RF-1", "reject", "b")', 'ev("RF-1", "pay", "c")', 'ev("RF-2", "request", "a", 5)', 'ev("RF-2", "reject", "b")', 'ev("RF-2", "approve", "b")') }],
    ['process(lines)', ['reject after approval, approve once too often', 'từ chối sau khi duyệt, duyệt thừa một lần'], { truoc: L('ev("RF-1", "request", "a", 5)', 'ev("RF-1", "approve", "b")', 'ev("RF-1", "approve", "c")', 'ev("RF-1", "reject", "c")') }],
    ['process(lines)', ['the same code twice', 'trùng mã'], { truoc: L('ev("RF-1", "request", "a", 5)', 'ev("RF-1", "approve", "b")', 'ev("RF-1", "request", "x", 7)') }],
    ['process(lines)', ['the entrance', 'cửa vào'], { truoc: L('ev("1", "request", "a", 5)', 'ev("RF-1", "request", "", 5)', 'ev("RF-1", "request", "a", 0)', 'ev("RF-1", "request", "a", 5, admin=True)', 'ev("RF-1", "request", "a", "abc")') }],
  ],
  an: 6,
  goiY: [['Start with `Event`: the last check of the list needs nothing else.', 'Bắt đầu từ `Event`: ca cuối trong danh sách chỉ cần mỗi nó.'], ['Keep a list of the people who approved. The state follows from its length, so it can be a property.', 'Giữ list những người đã duyệt. Trạng thái suy ra từ độ dài list đó, nên làm thành property được.'], ['Raise one exception of your own for every broken rule; `process` catches it together with `ValidationError`.', 'Vi phạm luật nào cũng ném một ngoại lệ của riêng bạn; `process` bắt nó cùng với `ValidationError`.']],
  loi: [['Counting approvals instead of people: one person clicks twice, and the money is gone.', 'Đếm số lượt duyệt thay vì số người: một người bấm hai lần là tiền bay.'], ['Putting the refund into the dict before all checks are done.', 'Đưa khoản hoàn vào dict khi chưa kiểm xong.'], ['Replacing an existing refund with a second request of the same code: the approvals are lost, or worse, the amount changes after the approval.', 'Để yêu cầu thứ hai trùng mã thay thế khoản cũ: mất lượt duyệt, tệ hơn là đổi được số tiền sau khi đã duyệt.']],
  gt: ['The rule of four eyes is one of the oldest protections against fraud. In the class it stands in two lines that anybody in accounting can read. Agents that act on their own (see the AI Agents course) need exactly this: the model may request, but a different person approves, and the program enforces it.', 'Luật bốn mắt là một trong những cách chống gian lận lâu đời nhất. Trong class nó chỉ là hai dòng mà kế toán cũng đọc được. Agent AI tự hành động cũng cần đúng thứ này: mô hình được phép yêu cầu, nhưng một người khác phải duyệt, và chương trình bắt buộc điều đó.'],
  kn: ['pydantic', 'class', 'state', 'approval'],
  sai: [
    ['đếm lượt duyệt, không đếm người', SOAN.replace('        if by in self.approved_by:\n            raise NotAllowed("the second approval must come from somebody else")\n', '')],
    ['cho tự duyệt', SOAN.replace('if by == self.by', 'if False')],
    ['ranh giới >=', SOAN.replace('self.amount > BIG', 'self.amount >= BIG')],
    ['trùng mã ghi đè', SOAN.replace('if event.refund in refunds:', 'if False:')],
    ['trả khi chưa duyệt', SOAN.replace('self._check("approved")\n        self.end = "paid"', 'self._check("approved", "requested")\n        self.end = "paid"')],
    ['không từ chối được sau duyệt', SOAN.replace('self._check("requested", "approved")', 'self._check("requested")')],
    ['nhận trường thừa', SOAN.replace('    model_config = ConfigDict(extra="forbid")\n', '')],
    ['số 0 được nhận', SOAN.replace('gt=0', 'ge=0')],
    ['yêu cầu thiếu tiền', SOAN.replace('                if event.amount is None:\n                    raise NotAllowed("a request needs an amount")\n', '').replace('self.amount > BIG', '(self.amount or 0) > BIG')],
  ],
  dung: [['bảng bước chuyển + set người duyệt', `from typing import Literal\n\nfrom pydantic import BaseModel, Field\n\n\nclass Event(BaseModel, extra="forbid"):\n    refund: str = Field(pattern=r"^RF-\\d+$")\n    action: Literal["request", "approve", "reject", "pay"]\n    by: str = Field(min_length=1)\n    amount: int | None = Field(None, gt=0)\n\n\nclass Refused(ValueError):\n    pass\n\n\nALLOWED = {"requested": {"approve", "reject"}, "approved": {"pay", "reject"}}\n\n\nclass Refund:\n    def __init__(self, by, amount):\n        self.by, self.amount, self.people, self.state = by, amount, set(), "requested"\n\n    def apply(self, action, by):\n        if action not in ALLOWED.get(self.state, set()):\n            raise Refused(f"{self.state}: {action}")\n        if action == "reject":\n            self.state = "rejected"\n        elif action == "pay":\n            self.state = "paid"\n        else:\n            if by in self.people | {self.by}:\n                raise Refused("four eyes")\n            self.people.add(by)\n            if len(self.people) == (1 if self.amount <= 1_000_000 else 2):\n                self.state = "approved"\n\n\ndef process(lines):\n    refunds, problems = {}, []\n    for i, line in enumerate(lines):\n        try:\n            e = Event.model_validate_json(line)\n            known = refunds.get(e.refund)\n            if e.action == "request":\n                if known or not e.amount:\n                    raise Refused("request")\n                refunds[e.refund] = Refund(e.by, e.amount)\n            elif known is None:\n                raise Refused("unknown")\n            else:\n                known.apply(e.action, e.by)\n        except ValueError:\n            problems.append(i + 1)\n    return {k: r.state for k, r in refunds.items()}, problems\n`]],
});
export default modun('py-4-6-lab', '4.6 Lab: refunds need two pairs of eyes', [D1]);
