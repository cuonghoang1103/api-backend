import { ham, modun } from './_rag.mjs';

export default modun('rag-9-4-chi-phi-quy-mo', '9.4 A key for old answers', [
  ham({
    ten: ['When may an old answer be used again?', 'Khi nào được dùng lại câu trả lời cũ?'], kho: 'MEDIUM', phut: 15, kn: ['cache key', 'rights'],
    mo: ['Write a class `Answers` with `get(question, role, day)`, `put(question, role, day, answer)` and `collection_changed()`. An answer may be used again only for the same question, the same role, the same day and the same state of the collection.', 'Viết lớp `Answers` có `get(question, role, day)`, `put(question, role, day, answer)` và `collection_changed()`. Câu trả lời chỉ được dùng lại cho cùng câu hỏi, cùng vai, cùng ngày và cùng trạng thái của kho.'],
    yeu: [['The same question: capital letters, blanks at the ends and several blanks in between do not count. Accents and all other signs do.', 'Cùng câu hỏi: không tính chữ hoa, dấu cách hai đầu và nhiều dấu cách ở giữa. Dấu tiếng Việt và mọi ký tự khác thì có tính.'], ['Not known: `None`.', 'Chưa có: `None`.'], ['Answers that begin with `"Trục trặc"` are not stored: the next one shall get a real one.', 'Câu trả lời mở đầu bằng `"Trục trặc"` thì không lưu: người sau phải nhận được câu thật.']],
    dau: `class Answers:
    def get(self, question, role, day):
        pass

    def put(self, question, role, day, answer):
        pass

    def collection_changed(self):
        pass
`,
    giai: `class Answers:
    def __init__(self):
        self.known = {}
        self.version = 0

    def _key(self, question, role, day):
        return " ".join(question.lower().split()), role, day, self.version

    def get(self, question, role, day):
        return self.known.get(self._key(question, role, day))

    def put(self, question, role, day, answer):
        if not answer.startswith("Trục trặc"):
            self.known[self._key(question, role, day)] = answer

    def collection_changed(self):
        # old answers can never be found again; empty the store as well
        self.version += 1
        self.known.clear()
`,
    ca: [
      ['A.get("  cưới nghỉ  MẤY ngày?", "nhan-vien", "2026-12-23")', ['blanks and capital letters', 'dấu cách và chữ hoa'], { truoc: 'A = Answers()\nA.put("Cưới nghỉ mấy ngày?", "nhan-vien", "2026-12-23", "5 ngày")', mong: "'5 ngày'" }],
      ['A.get("Lương tài xế bậc 2?", "nhan-vien", "2026-12-23")', ['another role', 'vai khác'], { truoc: 'A = Answers()\nA.put("Lương tài xế bậc 2?", "nhan-su", "2026-12-23", "9 triệu")', mong: 'None' }],
      ['A.get("Phép mấy ngày?", "nhan-vien", "2026-01-01")', ['another day', 'ngày khác'], { truoc: 'A = Answers()\nA.put("Phép mấy ngày?", "nhan-vien", "2025-12-31", "12 ngày")', mong: 'None' }],
      ['A.get("x", "r", "d")', ['the collection has changed', 'kho đã thay đổi'], { truoc: 'A = Answers()\nA.put("x", "r", "d", "cũ")\nA.collection_changed()', mong: 'None' }],
      ['A.get("x", "r", "d")', ['out of order is not kept', 'trục trặc thì không lưu'], { truoc: 'A = Answers()\nA.put("x", "r", "d", "Trục trặc, thử lại sau.")', mong: 'None' }],
      ['A.get("nghi may ngay", "r", "d"), A.get("nghỉ mấy ngày", "r", "d")', ['accents count', 'có tính dấu'], { truoc: 'A = Answers()\nA.put("nghỉ mấy ngày", "r", "d", "5")', mong: "(None, '5')" }],
      ['B.get("x", "r", "d")', ['two stores do not share anything', 'hai kho không dùng chung gì'], { truoc: 'A, B = Answers(), Answers()\nA.put("x", "r", "d", "của A")', mong: 'None' }],
    ], an: 3,
    goiY: [['The key is a tuple of everything on which the answer depends.', 'Khoá là một tuple gồm mọi thứ mà câu trả lời phụ thuộc vào.'], ['Create the dict in `__init__`; a dict in the class body is shared by all objects.', 'Tạo dict trong `__init__`; dict đặt trong thân lớp thì mọi đối tượng dùng chung.']],
    loi: [['Leaving out the role: the first question from human resources publishes the wages.', 'Bỏ sót vai: câu hỏi đầu tiên của phòng nhân sự làm lộ bảng lương.'], ['Leaving out the day: on 1 January everybody hears about twelve days of vacation, from the handbook of last year.', 'Bỏ sót ngày: mùng 1 tháng Giêng ai cũng nghe nói mười hai ngày phép, theo sổ tay năm ngoái.']],
    gt: ['A cache is quickly built and quickly wrong. Ask for each part: if this changes, may the answer stay? And before all that ask what a month costs without it.', 'Bộ nhớ đệm dựng nhanh mà sai cũng nhanh. Với từng phần hãy hỏi: thứ này đổi thì câu trả lời có được giữ không? Và trước hết hãy hỏi: không có nó thì một tháng tốn bao nhiêu.'],
    sai: [['thiếu vai', `class Answers:
    def __init__(self):
        self.k = {}

    def get(self, q, role, day):
        return self.k.get((" ".join(q.lower().split()), day))

    def put(self, q, role, day, a):
        if not a.startswith("Trục trặc"):
            self.k[" ".join(q.lower().split()), day] = a

    def collection_changed(self):
        self.k = {}
`], ['dict dùng chung', `class Answers:
    k = {}

    def get(self, q, role, day):
        return self.k.get((" ".join(q.lower().split()), role, day))

    def put(self, q, role, day, a):
        if not a.startswith("Trục trặc"):
            self.k[" ".join(q.lower().split()), role, day] = a

    def collection_changed(self):
        self.k.clear()
`], ['lưu cả trục trặc', `class Answers:
    def __init__(self):
        self.k = {}

    def get(self, q, role, day):
        return self.k.get((" ".join(q.lower().split()), role, day))

    def put(self, q, role, day, a):
        self.k[" ".join(q.lower().split()), role, day] = a

    def collection_changed(self):
        self.k = {}
`]],
    dung: [['khoá chuỗi json', `import json


class Answers:
    def __init__(self):
        self.collection_changed()

    def collection_changed(self):
        self.store = {}

    @staticmethod
    def key(*parts):
        question, *rest = parts
        return json.dumps([question.casefold().split(), *rest], default=str)

    def get(self, question, role, day):
        return self.store.get(self.key(question, role, day))

    def put(self, question, role, day, answer):
        if answer[:9] != "Trục trặc":
            self.store[self.key(question, role, day)] = answer
`]],
  }),
]);
