/** 8.1 — httpx.Client, params, kiểm bằng Pydantic. Máy chủ giả: httpx.MockTransport trong tệp đề. */
import { ham, modun } from './_py.mjs';

const GIA = `import json

import httpx

ORDERS = [
    {"code": "SM-1", "city": "HN", "amount": 5000},
    {"code": "SM-2", "city": "DN", "amount": 7000},
    {"code": "SM-3", "city": "HN", "amount": 9000},
]
asked = []


def answer(request):
    asked.append(str(request.url))
    city = request.url.params.get("city")
    if request.url.path != "/orders":
        return httpx.Response(404, json={"error": "not here"})
    if city == "down":
        return httpx.Response(503, text="<h1>Sorry</h1>")
    if city == "moving":
        return httpx.Response(200, text="<h1>We are moving house</h1>")
    if city == "odd":
        return httpx.Response(200, json=[{"code": "SM-9", "city": "odd", "amount": -1}])
    return httpx.Response(200, json=[o for o in ORDERS if o["city"] == city])


def make_client():
    transport = httpx.MockTransport(answer)
    return httpx.Client(transport=transport, base_url="https://partner.example")
`.replace('import json\n\n', '');
const G = `import httpx
from pydantic import BaseModel, Field, TypeAdapter, ValidationError


class PartnerError(Exception):
    pass


class Order(BaseModel):
    code: str = Field(pattern=r"^SM-\\d+$")
    city: str
    amount: int = Field(gt=0)


ORDERS = TypeAdapter(list[Order])


def load_orders(client, city):
    try:
        answer = client.get("/orders", params={"city": city}).raise_for_status()
        return ORDERS.validate_json(answer.content)
    except httpx.HTTPStatusError as e:
        raise PartnerError(f"status {e.response.status_code}") from e
    except httpx.TransportError as e:
        raise PartnerError("no answer") from e
    except ValidationError as e:
        raise PartnerError("not what was agreed") from e
`;
const D1 = ham({
  ten: ['Orders of a city, checked', 'Đơn của một thành phố, đã kiểm'], kho: 'MEDIUM', phut: 20, can: ['httpx', 'pydantic'],
  mo: ['`fake.py` contains a client with a false partner behind it; nothing leaves your browser. Write the function that turns his answers into clean objects or into **one** kind of error.', '`fake.py` có một client với đối tác giả phía sau; không có gì rời khỏi trình duyệt của bạn. Hãy viết hàm biến câu trả lời của họ thành đối tượng sạch, hoặc thành **một** loại lỗi duy nhất.'],
  yeu: [['`load_orders(client, city)` calls `/orders` with the query `city` and returns a list of `Order` (Pydantic model with `code` = `SM-` plus digits, `city`, `amount` above 0).', '`load_orders(client, city)` gọi `/orders` với tham số `city` và trả về list `Order` (model Pydantic có `code` = `SM-` cộng chữ số, `city`, `amount` lớn hơn 0).'], ['Every trouble becomes a `PartnerError`: `status 503` for a bad status, `no answer` if the connection fails, `not what was agreed` if the content is no list of good orders. The first error stays as the cause.', 'Mọi rắc rối thành `PartnerError`: `status 503` khi mã trạng thái xấu, `no answer` khi không kết nối được, `not what was agreed` khi nội dung không phải list các đơn tốt. Lỗi đầu tiên được giữ làm nguyên nhân.'], ['City names with spaces or `&` must arrive unharmed.', 'Tên thành phố có dấu cách hoặc `&` phải tới nơi nguyên vẹn.']],
  dau: `class PartnerError(Exception):
    pass


def load_orders(client, city):
    return client.get(f"/orders?city={city}").json()
`,
  giai: G, tepDe: { 'fake.py': GIA },
  ca: [['[(o.code, o.amount) for o in load_orders(make_client(), "HN")]', null, { truoc: 'from fake import make_client', mong: "[('SM-1', 5000), ('SM-3', 9000)]" }], ['load_orders(make_client(), "down")', ['a 503', 'mã 503'], { truoc: 'from fake import make_client', nem: 'PartnerError', chua: '^status 503$' }], ['load_orders(make_client(), "moving")', ['200, but HTML', '200 nhưng là HTML'], { truoc: 'from fake import make_client', nem: 'PartnerError', chua: '^not what was agreed$' }], ['load_orders(make_client(), "odd")', ['a negative amount', 'số tiền âm'], { truoc: 'from fake import make_client', nem: 'PartnerError', chua: 'agreed' }], ['load_orders(dead, "HN")', ['no connection', 'không kết nối được'], { truoc: 'import httpx\ndef broken(request):\n    raise httpx.ConnectError("refused")\ndead = httpx.Client(transport=httpx.MockTransport(broken), base_url="https://x.example")', nem: 'PartnerError', chua: '^no answer$' }], ['(load_orders(make_client(), "Hà Nội & co"), httpx.URL(asked[-1]).params["city"])', ['spaces, & and Vietnamese letters', 'dấu cách, & và chữ Việt'], { truoc: 'import httpx\nfrom fake import make_client, asked', mong: "([], 'Hà Nội & co')" }], ['cause', ['the cause is kept', 'giữ nguyên nhân'], { truoc: 'from fake import make_client\ntry:\n    load_orders(make_client(), "down")\nexcept PartnerError as e:\n    cause = type(e.__cause__).__name__' }]],
  an: 4,
  goiY: [['`client.get("/orders", params={"city": city}).raise_for_status()`', '`client.get("/orders", params={"city": city}).raise_for_status()`'], ['`TypeAdapter(list[Order]).validate_json(answer.content)` reads and checks in one step.', '`TypeAdapter(list[Order]).validate_json(answer.content)` đọc và kiểm trong một bước.'], ['Three `except` branches, each with `raise PartnerError(…) from e`.', 'Ba nhánh `except`, nhánh nào cũng `raise PartnerError(…) from e`.']],
  loi: [['`except Exception`: a typing mistake of your own is then a “partner error”.', '`except Exception`: lỗi gõ sai của chính bạn cũng thành “lỗi đối tác”.'], ['An f-string for the address: `Hà Nội & co` becomes the city `Hà Nội ` and a parameter ` co`.', 'Ghép địa chỉ bằng f-string: `Hà Nội & co` thành thành phố `Hà Nội ` và một tham số ` co`.']],
  gt: ['The rest of the program knows `Order` and `PartnerError`, and nothing of httpx, JSON or status codes. When the partner changes something, you repair one function.', 'Phần còn lại của chương trình chỉ biết `Order` và `PartnerError`, không biết gì về httpx, JSON hay mã trạng thái. Đối tác đổi gì đó thì bạn chỉ sửa một hàm.'],
  kn: ['httpx', 'pydantic', 'raise from'],
  sai: [['không raise_for_status', G.replace('.raise_for_status()', '')], ['ghép địa chỉ', G.replace('"/orders", params={"city": city}', 'f"/orders?city={city}"')], ['không bắt lỗi mạng', G.replace(/    except httpx\.TransportError as e:\n.*\n/, '')], ['không kiểm số tiền', G.replace(' = Field(gt=0)', '')], ['mất nguyên nhân', G.replaceAll(' from e', ' from None')], ['không bắt HTML', G.replace(/    except ValidationError as e:\n.*\n/, '')]],
  dung: [['json rồi model_validate', `import httpx\nfrom pydantic import BaseModel\nfrom typing import Annotated\nfrom pydantic import StringConstraints, PositiveInt\n\n\nclass PartnerError(RuntimeError):\n    pass\n\n\nclass Order(BaseModel):\n    code: Annotated[str, StringConstraints(pattern="^SM-[0-9]+$")]\n    city: str\n    amount: PositiveInt\n\n\ndef load_orders(client, city):\n    try:\n        r = client.request("GET", "/orders", params=[("city", city)])\n    except httpx.RequestError as e:\n        raise PartnerError("no answer") from e\n    try:\n        r.raise_for_status()\n    except httpx.HTTPError as e:\n        raise PartnerError("status " + str(r.status_code)) from e\n    try:\n        return [Order(**row) for row in r.json()]\n    except (ValueError, TypeError) as e:\n        raise PartnerError("not what was agreed") from e\n`]],
});
export default modun('py-8-1-requests-httpx', '8.1 One call, checked', [D1]);
