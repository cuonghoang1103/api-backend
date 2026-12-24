import { ham, modun } from './_rag.mjs';

export default modun('rag-7-2-prompt-tri-dan', '7.2 Read an answer strictly', [
  ham({
    ten: ['Only answers of the right shape', 'Chỉ nhận câu trả lời đúng khuôn'], kho: 'MEDIUM', phut: 18, kn: ['json', 'validation'],
    mo: ['The model shall answer with `{"claims": [{"text": "...", "source": 1, "quote": "..."}], "missing": "..."}`. Write `read(answer, n)`; `n` is the number of passages it was given. Return `(claims, missing)`: `claims` as a list of tuples `(text, source, quote)`.', 'Mô hình phải trả lời dạng `{"claims": [{"text": "...", "source": 1, "quote": "..."}], "missing": "..."}`. Viết `read(answer, n)`; `n` là số đoạn đã đưa cho nó. Trả về `(claims, missing)`: `claims` là danh sách tuple `(text, source, quote)`.'],
    yeu: [['Everything that does not fit raises `ValueError`: no JSON, a missing field, a text that is no string, a `source` that is no whole number from 1 to `n`.', 'Thứ gì không khớp thì ném `ValueError`: không phải JSON, thiếu trường, chữ mà không phải chuỗi, `source` không phải số nguyên từ 1 tới `n`.'], ['Empty `text` or `quote` (also only blanks): `ValueError`.', '`text` hoặc `quote` rỗng (kể cả toàn dấu cách): `ValueError`.'], ['Extra fields do no harm. No claims and an empty `missing`: `ValueError`, because then it has said nothing at all.', 'Có thêm trường lạ thì không sao. Không có claim nào mà `missing` cũng rỗng: `ValueError`, vì như vậy là chẳng nói gì.']],
    dau: `import json


def read(answer, n):
    data = json.loads(answer)
    return [(c["text"], c["source"], c["quote"]) for c in data["claims"]], data["missing"]
`,
    giai: `import json


def filled(x):
    return isinstance(x, str) and x.strip() != ""


def read(answer, n):
    try:
        data = json.loads(answer)
        claims = [(c["text"], c["source"], c["quote"]) for c in data["claims"]]
        missing = data["missing"]
    except (KeyError, TypeError) as e:
        raise ValueError(f"wrong shape: {e!r}") from e
    for text, source, quote in claims:
        if not (filled(text) and filled(quote)):
            raise ValueError("empty text or quote")
        if type(source) is not int or not 1 <= source <= n:
            raise ValueError(f"no passage {source!r}")
    if not isinstance(missing, str) or not (claims or missing.strip()):
        raise ValueError("nothing said")
    return claims, missing
`,
    ca: [
      ['read(OK, 2)', ['a good answer', 'câu trả lời tốt'], { truoc: 'OK = \'{"claims": [{"text": "Nghỉ 5 ngày.", "source": 2, "quote": "nghỉ 5 ngày"}], "missing": ""}\'', mong: "([('Nghỉ 5 ngày.', 2, 'nghỉ 5 ngày')], '')" }],
      ['read(\'{"claims": [], "missing": "Không có quy định."}\', 3)', ['honestly nothing', 'thật thà là không có'], { mong: "([], 'Không có quy định.')" }],
      ['read(\'{"claims": [{"text": "a", "source": 3, "quote": "b"}], "missing": ""}\', 2)', ['a passage that was never given', 'đoạn chưa hề được đưa'], { nem: 'ValueError' }],
      ['read("Bạn được nghỉ 5 ngày.", 2)', ['no JSON', 'không phải JSON'], { nem: 'ValueError' }],
      ['read(\'{"claims": [{"text": "a", "source": 1}], "missing": ""}\', 2)', ['no quote', 'thiếu trích dẫn'], { nem: 'ValueError' }],
      ['read(\'{"claims": [{"text": "a", "source": 1, "quote": "  "}], "missing": ""}\', 2)', ['a quote of blanks', 'trích dẫn toàn dấu cách'], { nem: 'ValueError' }],
      ['read(\'{"claims": [], "missing": ""}\', 2)', ['says nothing', 'chẳng nói gì'], { nem: 'ValueError' }],
      ['read(\'["claims"]\', 2)', ['a list instead of an object', 'danh sách thay vì đối tượng'], { nem: 'ValueError' }],
    ], an: 4,
    goiY: [['`json.JSONDecodeError` is already a `ValueError`; `KeyError` and `TypeError` you have to turn into one.', '`json.JSONDecodeError` vốn đã là `ValueError`; còn `KeyError` và `TypeError` thì bạn phải đổi.'], ['First take the shape apart, then check the values.', 'Trước hết tháo khuôn ra, rồi mới kiểm từng giá trị.']],
    loi: [['Reading generously: `source` 0 becomes the last passage, and a missing quote an empty text that occurs in every passage.', 'Đọc dễ dãi: `source` 0 thành đoạn cuối, còn trích dẫn thiếu thành chữ rỗng, thứ có mặt trong mọi đoạn.'], ['Letting `KeyError` through: the program above catches `ValueError`, and the user sees a white page.', 'Để `KeyError` lọt ra: chương trình bên trên chỉ bắt `ValueError`, và người dùng thấy trang trắng.']],
    gt: ['Whoever reads strictly has only two cases to handle: a complete answer or “out of order”. Everything half is the first of these in disguise.', 'Đọc chặt thì chỉ còn hai trường hợp phải xử lý: câu trả lời đầy đủ, hoặc “trục trặc”. Mọi thứ nửa vời đều là trục trặc giả dạng câu trả lời.'],
    sai: [['không kiểm số nguồn', `import json


def read(answer, n):
    try:
        d = json.loads(answer)
        out = [(c["text"], c["source"], c["quote"]) for c in d["claims"]]
        m = d["missing"]
    except (KeyError, TypeError) as e:
        raise ValueError from e
    if not all(t.strip() and q.strip() for t, _, q in out) or not (out or m.strip()):
        raise ValueError
    return out, m
`], ['KeyError lọt ra', `import json


def read(answer, n):
    d = json.loads(answer)
    out = [(c["text"], c["source"], c["quote"]) for c in d["claims"]]
    for t, s, q in out:
        if not t.strip() or not q.strip() or not 1 <= s <= n:
            raise ValueError
    if not out and not d["missing"].strip():
        raise ValueError
    return out, d["missing"]
`], ['thiếu trích thì cho rỗng', `import json


def read(answer, n):
    d = json.loads(answer)
    if not isinstance(d, dict):
        raise ValueError
    out = [(c.get("text", ""), c.get("source", 0), c.get("quote", "")) for c in d.get("claims", [])]
    if any(not 1 <= s <= n for _, s, _ in out) or not (out or d.get("missing")):
        raise ValueError
    return out, d.get("missing", "")
`]],
    dung: [['kiểm từng bước', `import json


def read(answer, n):
    d = json.loads(answer)
    if not isinstance(d, dict) or not isinstance(d.get("claims"), list) or not isinstance(d.get("missing"), str):
        raise ValueError("shape")
    out = []
    for c in d["claims"]:
        if not isinstance(c, dict):
            raise ValueError("claim")
        t, s, q = c.get("text"), c.get("source"), c.get("quote")
        if not (isinstance(t, str) and t.strip() and isinstance(q, str) and q.strip()):
            raise ValueError("text")
        if s not in range(1, n + 1) or isinstance(s, (bool, float)):
            raise ValueError("source")
        out.append((t, s, q))
    if not out and not d["missing"].strip():
        raise ValueError("nothing")
    return out, d["missing"]
`]],
  }),
]);
