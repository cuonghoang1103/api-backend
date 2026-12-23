/** 5.3 — pathlib, JSON, JSON Lines. */
import { ham, modun } from './_py.mjs';

const KE = `from pathlib import Path


def inventory(folder):
    found = {}
    for path in Path(folder).rglob("*"):
        parts = path.relative_to(folder).parts
        hidden = any(part.startswith(".") for part in parts)
        if not path.is_file() or hidden:
            continue
        kind = path.suffix.lower() or "(none)"
        count, size = found.get(kind, (0, 0))
        found[kind] = (count + 1, size + path.stat().st_size)
    return dict(sorted(found.items()))
`;
const TEP = 'from pathlib import Path\nroot = Path("in")\nfor name, text in {';
const D1 = ham({
  ten: ['What is in this folder?', 'Trong thư mục này có gì?'], kho: 'EASY', phut: 15,
  mo: ['Before you automate anything you look at what is really there. Write the small tool that answers this for a folder you have never seen.', 'Trước khi tự động hoá thứ gì, hãy xem thật ra ở đó có gì. Hãy viết công cụ nhỏ trả lời câu đó cho một thư mục bạn chưa từng thấy.'],
  yeu: [['`inventory(folder)` goes through the folder and all subfolders and returns a dict ending → `(number of files, bytes together)`, sorted by the ending.', '`inventory(folder)` đi qua thư mục và mọi thư mục con, trả về dict đuôi tệp → `(số tệp, tổng số byte)`, sắp theo đuôi.'], ['Endings are written in lower case with the point: `.csv`. Files without an ending count as `(none)`.', 'Đuôi tệp viết thường, có dấu chấm: `.csv`. Tệp không có đuôi thì tính là `(none)`.'], ['Files and folders whose name begins with a point are ignored, with everything inside.', 'Bỏ qua tệp và thư mục có tên bắt đầu bằng dấu chấm, cùng mọi thứ bên trong.']],
  dau: `from pathlib import Path


def inventory(folder):
    return {path.suffix: 1 for path in Path(folder).iterdir()}
`,
  giai: KE,
  ca: [['inventory("in")', null, { truoc: `${TEP}"a.csv": "12345", "b.csv": "1", "sub/c.txt": "123"}.items():\n    (root / name).parent.mkdir(parents=True, exist_ok=True)\n    (root / name).write_text(text, encoding="utf-8")`, mong: "{'.csv': (2, 6), '.txt': (1, 3)}" }], ['inventory("in")', ['capital letters and no ending', 'chữ hoa và không có đuôi'], { truoc: `${TEP}"A.CSV": "1", "b.csv": "1", "README": "12"}.items():\n    (root / name).parent.mkdir(parents=True, exist_ok=True)\n    (root / name).write_text(text, encoding="utf-8")`, mong: "{'(none)': (1, 2), '.csv': (2, 2)}" }], ['inventory("in")', ['hidden files and folders', 'tệp và thư mục ẩn'], { truoc: `${TEP}".env": "secret", ".git/config": "x", "a.txt": "1", "sub/.cache/b.txt": "22"}.items():\n    (root / name).parent.mkdir(parents=True, exist_ok=True)\n    (root / name).write_text(text, encoding="utf-8")` }], ['inventory("in")', ['bytes, not letters', 'byte chứ không phải chữ'], { truoc: `${TEP}"n.txt": "Huế"}.items():\n    (root / name).parent.mkdir(parents=True, exist_ok=True)\n    (root / name).write_text(text, encoding="utf-8")` }], ['(inventory("in"), list(inventory("in")))', ['a folder with a point in its name, and the order', 'thư mục có dấu chấm trong tên, và thứ tự'], { truoc: `${TEP}"v1.2/z.txt": "1", "a.csv": "1", "x.md": "1"}.items():\n    (root / name).parent.mkdir(parents=True, exist_ok=True)\n    (root / name).write_text(text, encoding="utf-8")` }], ['inventory("in")', ['an empty folder, started from a hidden place', 'thư mục rỗng'], { truoc: 'from pathlib import Path\nPath("in").mkdir()' }]],
  an: 4,
  goiY: [['`Path(folder).rglob("*")` delivers files **and** folders.', '`Path(folder).rglob("*")` đưa ra cả tệp **lẫn** thư mục.'], ['`path.relative_to(folder).parts` gives all names below the starting folder.', '`path.relative_to(folder).parts` cho mọi cái tên nằm dưới thư mục bắt đầu.'], ['`path.stat().st_size` is the size in bytes.', '`path.stat().st_size` là kích thước tính bằng byte.']],
  loi: [['Counting folders such as `v1.2` as files with the ending `.2`.', 'Đếm cả thư mục như `v1.2` thành tệp có đuôi `.2`.'], ['Checking only the name of the file: `.git/config` is then counted.', 'Chỉ xét tên tệp: khi đó `.git/config` vẫn bị đếm.'], ['`len(text)` counts letters; `Huế` has 3 letters and 5 bytes.', '`len(text)` đếm chữ; `Huế` có 3 chữ và 5 byte.']],
  gt: ['Ten lines, and you know whether the customer has 12 or 12,000 files, and that a third of them are photos. It is the best first question to a foreign folder.', 'Mười dòng mã là biết khách có 12 hay 12.000 tệp, và một phần ba trong số đó là ảnh. Đó là câu hỏi đầu tiên tốt nhất cho một thư mục lạ.'],
  kn: ['pathlib', 'rglob', 'stat'],
  sai: [['không đệ quy', KE.replace('rglob', 'glob')], ['đếm cả thư mục', KE.replace('not path.is_file() or hidden', 'hidden')], ['chỉ xét tên tệp ẩn', KE.replace('any(part.startswith(".") for part in parts)', 'path.name.startswith(".")')], ['phân biệt hoa thường', KE.replace('path.suffix.lower()', 'path.suffix')], ['đếm chữ', KE.replace('path.stat().st_size', 'len(path.read_text(encoding="utf-8"))')]],
  dung: [['os.walk', `import os\n\n\ndef inventory(folder):\n    found = {}\n    for place, folders, files in os.walk(folder):\n        folders[:] = [f for f in folders if not f.startswith(".")]\n        for name in files:\n            if name.startswith("."):\n                continue\n            kind = os.path.splitext(name)[1].lower() or "(none)"\n            old = found.setdefault(kind, [0, 0])\n            old[0] += 1\n            old[1] += os.path.getsize(os.path.join(place, name))\n    return {k: tuple(found[k]) for k in sorted(found)}\n`]],
});

const SO = `import json
from pathlib import Path


class Journal:
    def __init__(self, path):
        self.path = Path(path)

    def _parts(self):
        """the finished lines, and a last line that lost only its line end"""
        data = self.path.read_bytes() if self.path.exists() else b""
        cut = data.rfind(b"\\n") + 1
        try:
            json.loads(data[cut:])
            return data[:cut], data[cut:] + b"\\n"
        except ValueError:                     # half a line, or half a letter
            return data[:cut], b""

    def add(self, event):
        whole, last = self._parts()
        line = json.dumps(event, ensure_ascii=False) + "\\n"
        with self.path.open("ab") as f:
            f.truncate(len(whole))             # cut off the trace of the crash
            f.write(last + line.encode())

    def events(self):
        found = []
        text = b"".join(self._parts()).decode()
        for number, line in enumerate(text.split("\\n"), start=1):
            if not line.strip():
                continue
            try:
                found.append(json.loads(line))
            except json.JSONDecodeError as e:
                raise ValueError(f"{self.path.name} line {number}: {e.msg}") from e
        return found
`;
const D2 = ham({
  ten: ['A journal that survives a crash', 'Cuốn nhật ký sống sót qua lần sập'], kho: 'MEDIUM', phut: 20,
  mo: ['Your program writes down each finished step, so that the next start knows where to go on. The computer may lose power at any moment, also in the middle of a line.', 'Chương trình của bạn ghi lại từng bước đã xong, để lần khởi động sau biết làm tiếp từ đâu. Máy có thể mất điện bất cứ lúc nào, kể cả khi đang ghi dở một dòng.'],
  yeu: [['`Journal(path).add(event)` appends one JSON line (UTF-8, Vietnamese letters readable).', '`Journal(path).add(event)` ghi nối một dòng JSON (UTF-8, chữ Việt đọc được).'], ['`Journal(path).events()` returns all events in order; without a file an empty list.', '`Journal(path).events()` trả về mọi sự kiện theo thứ tự; chưa có tệp thì là list rỗng.'], ['A broken **last** line without a line end is the trace of a crash and is ignored, even if it ends in the middle of a letter (`ế` has three bytes).', 'Dòng **cuối** bị hỏng và không có ký tự xuống dòng là dấu vết của lần sập, bỏ qua, kể cả khi nó đứt giữa một chữ (`ế` gồm ba byte).'], ['After a crash `add` can go on, and no event is lost.', 'Sau lần sập, `add` ghi tiếp được và không mất sự kiện nào.'], ['A broken line anywhere else means that somebody changed the file: `ValueError` such as `run.jsonl line 2: …`.', 'Dòng hỏng ở chỗ khác nghĩa là có người sửa tệp: `ValueError` kiểu `run.jsonl line 2: …`.']],
  dau: `import json


class Journal:
    def __init__(self, path):
        self.path = path

    def add(self, event):
        with open(self.path, "w") as f:
            json.dump(event, f)

    def events(self):
        with open(self.path) as f:
            return [json.loads(line) for line in f]
`,
  giai: SO,
  ca: [['j.events()', null, { truoc: 'j = Journal("run.jsonl")\nj.add({"file": "hn.csv", "rows": 3})\nj.add({"file": "dn.csv", "rows": 5})', mong: "[{'file': 'hn.csv', 'rows': 3}, {'file': 'dn.csv', 'rows': 5}]" }], ['Journal("none.jsonl").events()', ['no file yet', 'chưa có tệp'], { mong: '[]' }], ['Journal("run.jsonl").events()', ['the last line was cut off', 'dòng cuối bị cụt'], { tepThem: { 'run.jsonl': '{"n": 1}\n{"n": 2}\n{"n": ' }, mong: "[{'n': 1}, {'n': 2}]" }], ['Journal("run.jsonl").events()', ['a broken line in the middle', 'dòng hỏng nằm giữa'], { tepThem: { 'run.jsonl': '{"n": 1}\n{"n": \n{"n": 3}\n' }, nem: 'ValueError', chua: '^run.jsonl line 2: ' }], ['Journal("run.jsonl").events()', ['the last line is broken, but complete with its line end', 'dòng cuối hỏng nhưng có xuống dòng đàng hoàng'], { tepThem: { 'run.jsonl': '{"n": 1}\noops\n' }, nem: 'ValueError', chua: 'line 2' }], ['(open("run.jsonl", encoding="utf-8").read(), j.events())', ['readable letters', 'chữ đọc được'], { truoc: 'j = Journal("run.jsonl")\nj.add({"city": "Huế"})' }], ['[e["n"] for e in Journal("run.jsonl").events()]', ['a complete last line without a line end still counts', 'dòng cuối đầy đủ mà thiếu xuống dòng vẫn được tính'], { tepThem: { 'run.jsonl': '{"n": 1}\n\n{"n": 2}' } }], ['j.events()', ['the crash, then two more events', 'sập, rồi ghi thêm hai sự kiện'], { truoc: 'j = Journal("run.jsonl")\nj.add({"n": 2})\nj.add({"n": 3})', tepThem: { 'run.jsonl': '{"n": 1}\n{"n": ' }, mong: "[{'n': 1}, {'n': 2}, {'n': 3}]" }], ['j.events()', ['the last line has lost only its line end, then one more event', 'dòng cuối chỉ thiếu xuống dòng, rồi thêm một sự kiện'], { truoc: 'j = Journal("run.jsonl")\nj.add({"n": 3})', tepThem: { 'run.jsonl': '{"n": 1}\n{"n": 2}' }, mong: "[{'n': 1}, {'n': 2}, {'n': 3}]" }], ['(j.events(), j.add({"n": 2}), j.events())', ['the power went off in the middle of a letter', 'mất điện giữa một chữ có dấu'], { truoc: 'from pathlib import Path\nPath("run.jsonl").write_bytes(\'{"n": 1}\\n{"city": "Huế\'.encode()[:-1])\nj = Journal("run.jsonl")', mong: "([{'n': 1}], None, [{'n': 1}, {'n': 2}])" }]],
  an: 4,
  goiY: [['Everything behind the last line end is the doubtful piece: `data.rfind(b"\\n") + 1`. Read **bytes**; half a letter cannot be decoded.', 'Mọi thứ sau dấu xuống dòng cuối cùng là mẩu đáng ngờ: `data.rfind(b"\\n") + 1`. Hãy đọc **byte**; nửa chữ thì không giải mã được.'], ['Before you write, cut the broken piece off (`f.truncate(length)`); otherwise the new event sticks to it.', 'Trước khi ghi, hãy cắt bỏ mẩu hỏng (`f.truncate(độ_dài)`); không thì sự kiện mới dính vào nó.'], ['If the last piece is complete JSON, only its line end is missing: keep it and add the line end.', 'Nếu mẩu cuối là JSON đầy đủ thì chỉ thiếu dấu xuống dòng: giữ nó lại và thêm dấu đó.']],
  loi: [['Simply appending after a crash: the new event is glued to the half line, and both are lost.', 'Sập xong cứ thế ghi nối: sự kiện mới dính vào nửa dòng cũ, và mất cả hai.'], ['Ignoring every broken line: then damage in the middle is never noticed.', 'Bỏ qua mọi dòng hỏng: hư hại ở giữa sẽ không ai biết.'], ['Mode `"w"`: each `add` deletes the past.', 'Chế độ `"w"`: mỗi lần `add` là xoá sạch quá khứ.'], ['Without `ensure_ascii=False` the file is full of `\\u1ebf`.', 'Thiếu `ensure_ascii=False` thì tệp đầy những `\\u1ebf`.']],
  gt: ['The place of the damage tells its story: at the end it was the power, in the middle it was a person or a bug. One is normal, the other must be loud. Databases write their journals after the same idea.', 'Vị trí hư hại kể lại câu chuyện: ở cuối là do mất điện, ở giữa là do người hoặc do lỗi. Một cái là bình thường, cái kia thì phải báo to. Cơ sở dữ liệu cũng ghi nhật ký theo ý này.'],
  kn: ['JSON Lines', 'append', 'crash safety'],
  sai: [['bỏ qua mọi dòng hỏng', SO.replace('                raise ValueError(f"{self.path.name} line {number}: {e.msg}") from e', '                continue')], ['ghi đè', SO.replace('.open("ab")', '.open("wb")').replace('f.truncate(len(whole))             # cut off the trace of the crash', 'pass')], ['chữ mã hoá', SO.replace(', ensure_ascii=False', '')], ['luôn bỏ dòng cuối', SO.replace('data[cut:] + b"\\n"', 'b""')], ['mọi dòng cuối hỏng đều bỏ', SO.replace('data.rfind(b"\\n") + 1', 'data.rstrip(b"\\n").rfind(b"\\n") + 1')], ['không có tệp thì lỗi', SO.replace(' if self.path.exists() else b""', '')], ['ghi tiếp vào nửa dòng', `import json\nfrom pathlib import Path\n\n\nclass Journal:\n    def __init__(self, path):\n        self.path = Path(path)\n\n    def add(self, event):\n        with self.path.open("a", encoding="utf-8") as f:\n            f.write(json.dumps(event, ensure_ascii=False) + "\\n")\n\n    def events(self):\n        if not self.path.exists():\n            return []\n        lines = self.path.read_text(encoding="utf-8").split("\\n")\n        found = []\n        for number, line in enumerate(lines, start=1):\n            if not line.strip():\n                continue\n            try:\n                found.append(json.loads(line))\n            except json.JSONDecodeError as e:\n                if number == len(lines):\n                    break\n                raise ValueError(f"{self.path.name} line {number}: {e.msg}") from e\n        return found\n`], ['không chịu nửa chữ', SO.replace('data = self.path.read_bytes() if self.path.exists() else b""', 'data = self.path.read_text(encoding="utf-8").encode() if self.path.exists() else b""')]],
  dung: [['ghi lại cả tệp', `import json\nimport os\n\n\nclass Journal:\n    def __init__(self, path):\n        self.path = str(path)\n\n    def events(self):\n        if not os.path.exists(self.path):\n            return []\n        with open(self.path, "rb") as f:\n            lines = f.read().split(b"\\n")\n        out = []\n        for n, line in enumerate(lines, 1):\n            if line.strip() == b"":\n                continue\n            try:\n                out.append(json.loads(line.decode("utf-8")))\n            except ValueError:\n                if n < len(lines):\n                    raise ValueError(f"{self.path} line {n}: broken") from None\n        return out\n\n    def add(self, event):\n        rows = [*self.events(), event]\n        with open(self.path + ".part", "w", encoding="utf-8") as f:\n            for row in rows:\n                f.write(json.dumps(row, ensure_ascii=False) + "\\n")\n        os.replace(self.path + ".part", self.path)\n`]],
});
export default modun('py-5-3-file-json', '5.3 Files, folders and JSON', [D1, D2]);
