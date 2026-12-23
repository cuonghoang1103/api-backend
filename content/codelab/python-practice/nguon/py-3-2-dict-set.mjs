/** 3.2 — dict và set. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['Keys, defaults and set arithmetic', 'Khoá, mặc định và phép toán tập hợp'], kho: 'EASY', phut: 8,
  mo: ['The lines run in this order, and some of them change the data.', 'Các dòng chạy theo thứ tự này, và vài dòng có sửa dữ liệu.'],
  chuanBi: 'd = {"HN": 3, "DN": 1}\na, b = {1, 2, 3}, {3, 4}\n',
  cau: [
    ['d.get("HP", 0)', ['`get` answers with the default and stores nothing.', '`get` trả về mặc định và không lưu gì.']],
    ['"HP" in d', ['Still not there.', 'Vẫn chưa có.']],
    ['d.setdefault("HP", 7)', ['`setdefault` stores the value and returns it.', '`setdefault` lưu giá trị rồi trả về nó.']],
    ['d | {"HN": 0}', ['Merging gives a new dict, the right side wins; the place of HN stays.', 'Hợp nhất cho dict mới, vế phải thắng; HN vẫn giữ chỗ cũ.']],
    ['list(d)', ['Walking through a dict gives the keys, in the order of adding.', 'Đi qua dict là đi qua các khoá, theo thứ tự thêm vào.']],
    ['a - b, b - a', ['Two different questions: only in a, only in b.', 'Hai câu hỏi khác nhau: chỉ có ở a, chỉ có ở b.']],
    ['{[1, 2]: "x"}', ['A list can change, so it cannot be a key.', 'List sửa được nên không làm khoá được.']],
    ['type({})', ['The empty braces are a dict; an empty set is `set()`.', 'Ngoặc nhọn rỗng là dict; set rỗng là `set()`.']],
  ],
  goiY: [['Which of `get` and `setdefault` changes the dict?', 'Trong `get` và `setdefault`, cái nào sửa dict?'], ['The prompt shows a type as `<class \'int\'>`.', 'Dấu nhắc hiện một kiểu dưới dạng `<class \'int\'>`.']],
  loi: [['Believing that `get` adds the key.', 'Tưởng `get` thêm khoá.'], ['Reading `a - b` as “all differences”.', 'Đọc `a - b` là “mọi chỗ khác nhau”.']],
  kn: ['dict.get', 'setdefault', 'set'],
});

const D2 = ham({
  ten: ['What changed in the price list?', 'Bảng giá đổi những gì?'], kho: 'EASY', phut: 12,
  mo: ['The supplier sends a new price list every week. The office wants to see the differences only.', 'Nhà cung cấp gửi bảng giá mới mỗi tuần. Văn phòng chỉ muốn xem chỗ khác.'],
  yeu: [['`compare(old, new)` receives two dicts name → price and returns a dict with three entries.', '`compare(old, new)` nhận hai dict tên → giá và trả về một dict có ba mục.'], ['`"added"` and `"removed"`: sorted lists of names. `"changed"`: a dict name → `(old price, new price)`.', '`"added"` và `"removed"`: list tên đã sắp. `"changed"`: dict tên → `(giá cũ, giá mới)`.'], ['Names with an unchanged price appear nowhere. A price of 0 is a price.', 'Tên có giá không đổi thì không xuất hiện. Giá 0 vẫn là một giá.']],
  dau: `def compare(old, new):
    return {"added": [], "removed": [], "changed": {}}
`,
  giai: `def compare(old, new):
    changed = {}
    for name in old:
        if name in new and old[name] != new[name]:
            changed[name] = (old[name], new[name])
    return {
        "added": sorted(new.keys() - old.keys()),
        "removed": sorted(old.keys() - new.keys()),
        "changed": changed,
    }
`,
  ca: [['compare({"tea": 15, "ink": 9, "pen": 5}, {"tea": 16, "pen": 5, "cup": 30})', null, { mong: "{'added': ['cup'], 'removed': ['ink'], 'changed': {'tea': (15, 16)}}" }], ['compare({"tea": 15}, {"tea": 15})', ['nothing changed', 'không đổi gì']], ['compare({}, {"b": 1, "a": 2})', ['all new, sorted', 'toàn hàng mới, đã sắp']], ['compare({"tea": 15, "ink": 0}, {"tea": 0, "ink": 4})', ['a price of 0', 'giá bằng 0']], ['compare({"b": 1, "a": 2, "c": 0}, {})', ['all gone', 'bỏ hết']]],
  an: 2,
  goiY: [['`new.keys() - old.keys()` gives the new names at once.', '`new.keys() - old.keys()` cho ngay các tên mới.'], ['For `changed` walk through the names that both have.', 'Với `changed` thì đi qua các tên cả hai bên đều có.']],
  loi: [['`if new.get(name)`: a price of 0 then counts as missing.', '`if new.get(name)`: giá 0 bị coi là không có.'], ['Returning a set: the order of the report is then accidental.', 'Trả về set: khi đó thứ tự trong báo cáo là ngẫu nhiên.']],
  gt: ['Three questions, three operations. The same function compares two versions of a configuration, two stocks or two lists of members.', 'Ba câu hỏi, ba phép toán. Vẫn hàm này dùng để so hai bản cấu hình, hai kho hàng hay hai danh sách thành viên.'],
  kn: ['dict', 'set difference'],
  sai: [['giá 0 coi là thiếu', `def compare(o, n):\n    return {"added": sorted(k for k in n if not o.get(k)), "removed": sorted(k for k in o if not n.get(k)), "changed": {k: (o[k], n[k]) for k in o if n.get(k) and o[k] and o[k] != n[k]}}\n`], ['không sắp', `def compare(o, n):\n    return {"added": [k for k in n if k not in o], "removed": [k for k in o if k not in n], "changed": {k: (o[k], n[k]) for k in o if k in n and o[k] != n[k]}}\n`], ['liệt kê cả giá không đổi', `def compare(o, n):\n    return {"added": sorted(n.keys() - o.keys()), "removed": sorted(o.keys() - n.keys()), "changed": {k: (o[k], n[k]) for k in o if k in n}}\n`]],
  dung: [['vòng lặp', `def compare(old, new):\n    result = {"added": [], "removed": [], "changed": {}}\n    for name in sorted(set(old) | set(new)):\n        if name not in old:\n            result["added"].append(name)\n        elif name not in new:\n            result["removed"].append(name)\n        elif old[name] != new[name]:\n            result["changed"][name] = (old[name], new[name])\n    return result\n`]],
});

const D3 = ham({
  ten: ['Turn an index round', 'Lật ngược một bảng tra'], kho: 'MEDIUM', phut: 15,
  mo: ['The shop stores which tags belong to each product. The search needs the opposite: which products carry a tag?', 'Cửa hàng lưu mỗi sản phẩm có những nhãn nào. Ô tìm kiếm cần chiều ngược lại: nhãn này có những sản phẩm nào?'],
  yeu: [['`invert(products)` turns `{"tea": ["hot", "new"], "ice": ["new"]}` into `{"hot": ["tea"], "new": ["ice", "tea"]}`.', '`invert(products)` biến `{"tea": ["hot", "new"], "ice": ["new"]}` thành `{"hot": ["tea"], "new": ["ice", "tea"]}`.'], ['The product names of a tag are sorted and appear once, even if a tag was typed twice.', 'Tên sản phẩm trong một nhãn được sắp và chỉ xuất hiện một lần, kể cả khi nhãn bị gõ hai lần.'], ['Tags are the same regardless of upper and lower case and of spaces at the ends; the result shows them in lower case. Empty tags are ignored.', 'Nhãn không phân biệt hoa thường và dấu cách ở hai đầu; kết quả hiện chữ thường. Nhãn rỗng thì bỏ qua.']],
  dau: `def invert(products):
    index = {}
    for name, tags in products.items():
        for tag in tags:
            index[tag] = name
    return index
`,
  giai: `from collections import defaultdict


def invert(products):
    index = defaultdict(set)                  # a set forgets repetitions by itself
    for name, tags in products.items():
        for tag in tags:
            tag = tag.strip().lower()
            if tag:
                index[tag].add(name)
    result = {}
    for tag, names in index.items():
        result[tag] = sorted(names)
    return result
`,
  ca: [['invert({"tea": ["hot", "new"], "ice": ["new"]})', null, { mong: "{'hot': ['tea'], 'new': ['ice', 'tea']}" }], ['invert({"tea": ["New "], "ice": ["new", " NEW"]})', ['different spelling', 'viết khác nhau']], ['invert({"b": ["x"], "a": ["x"], "c": []})', ['sorted, and a product without tags', 'đã sắp, và sản phẩm không có nhãn']], ['invert({"tea": ["", "  ", "hot", "hot"]})', ['empty and repeated tags', 'nhãn rỗng và nhãn lặp']], ['[invert({}), type(invert({"a": ["x"]})).__name__]', ['no products; a normal dict comes back', 'không có sản phẩm; trả về dict thường']]],
  an: 3,
  goiY: [['One tag has many names: the value must be a container.', 'Một nhãn có nhiều tên: giá trị phải là một vật chứa.'], ['Collect in a set, sort at the end.', 'Gom vào set, cuối cùng mới sắp.']],
  loi: [['`index[tag] = name` keeps only the last product.', '`index[tag] = name` chỉ giữ sản phẩm cuối cùng.'], ['Returning the `defaultdict` itself: whoever reads a missing tag then creates it.', 'Trả thẳng `defaultdict` ra ngoài: ai đọc một nhãn không có là vô tình tạo ra nó.']],
  gt: ['This is the inverted index, the heart of every search engine. The normal dict at the end behaves as other people expect: a missing key is an error.', 'Đây chính là chỉ mục ngược, trái tim của mọi máy tìm kiếm. Dict thường ở cuối cư xử đúng như người khác mong đợi: thiếu khoá là lỗi.'],
  kn: ['defaultdict', 'set', 'normalise'],
  sai: [['ghi đè', `def invert(p):\n    r = {}\n    for n, ts in p.items():\n        for t in ts:\n            if t.strip():\n                r[t.strip().lower()] = [n]\n    return r\n`], ['list nên bị trùng', `def invert(p):\n    r = {}\n    for n, ts in p.items():\n        for t in ts:\n            t = t.strip().lower()\n            if t:\n                r.setdefault(t, []).append(n)\n    return {t: sorted(ns) for t, ns in r.items()}\n`], ['trả defaultdict', `from collections import defaultdict\n\ndef invert(p):\n    r = defaultdict(list)\n    for n in sorted(p):\n        for t in sorted({x.strip().lower() for x in p[n]} - {""}):\n            r[t].append(n)\n    return r\n`], ['không sắp', `def invert(p):\n    r = {}\n    for n, ts in p.items():\n        for t in ts:\n            t = t.strip().lower()\n            if t and n not in r.setdefault(t, []):\n                r[t].append(n)\n    return r\n`]],
  dung: [['đi qua tên đã sắp', `def invert(products):\n    index = {}\n    for name in sorted(products):\n        for tag in products[name]:\n            key = tag.strip().casefold()\n            if key == "":\n                continue\n            if key not in index:\n                index[key] = []\n            if name not in index[key]:\n                index[key].append(name)\n    return index\n`]],
});
export default modun('py-3-2-dict-set', '3.2 Dicts and sets', [D1, D2, D3]);
