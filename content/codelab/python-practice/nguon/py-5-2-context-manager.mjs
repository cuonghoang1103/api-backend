/** 5.2 — with, @contextmanager. */
import { ham, modun } from './_py.mjs';

const CHANGED = `from contextlib import contextmanager


@contextmanager
def changed(settings, **new):
    before = dict(settings)            # a copy, not a second name
    settings.update(new)
    try:
        yield settings
    finally:
        settings.clear()
        settings.update(before)
`;
const D1 = ham({
  ten: ['Change a setting for a moment', 'Đổi cấu hình trong chốc lát'], kho: 'EASY', phut: 15,
  mo: ['A test wants to run with other settings and must leave no trace, not even when it fails.', 'Một phép thử muốn chạy với cấu hình khác và không được để lại dấu vết, kể cả khi nó hỏng.'],
  yeu: [['`with changed(settings, limit=5):` changes the dict `settings` inside the block.', '`with changed(settings, limit=5):` đổi dict `settings` trong khối.'], ['Afterwards everything is as before: changed values, added keys, and also keys that were deleted inside the block.', 'Sau khối mọi thứ trở về như cũ: giá trị bị đổi, khoá thêm vào, và cả khoá bị xoá trong khối.'], ['This also holds after an error, and the error goes on.', 'Có lỗi cũng vậy, và lỗi vẫn đi tiếp.'], ['It is the same dict object all the time, because other parts of the program hold it. `as` gives this dict.', 'Từ đầu tới cuối vẫn là đúng đối tượng dict đó, vì phần khác của chương trình đang giữ nó. `as` đưa ra chính dict này.']],
  dau: `from contextlib import contextmanager


@contextmanager
def changed(settings, **new):
    settings.update(new)
    yield
`,
  giai: CHANGED,
  ca: [['(inside, s)', null, { truoc: 's = {"limit": 50, "debug": False}\nwith changed(s, limit=5):\n    inside = dict(s)', mong: "({'limit': 5, 'debug': False}, {'limit': 50, 'debug': False})" }], ['s', ['an added key is gone again', 'khoá thêm vào lại biến mất'], { truoc: 's = {"limit": 50}\nwith changed(s, city="HN"):\n    pass', mong: "{'limit': 50}" }], ['(caught, s)', ['after an error', 'sau khi có lỗi'], { truoc: 's = {"limit": 50}\ntry:\n    with changed(s, limit=1):\n        raise ValueError("stop")\nexcept ValueError as e:\n    caught = str(e)', mong: "('stop', {'limit': 50})" }], ['s', ['changes made inside the block', 'những sửa đổi trong khối'], { truoc: 's = {"a": 1, "b": 2}\nwith changed(s, a=9):\n    del s["b"]\n    s["c"] = 3' }], ['(same, holder["limit"])', ['the same object', 'vẫn là một đối tượng'], { truoc: 's = {"limit": 50}\nholder = s\nwith changed(s, limit=5) as x:\n    same = x is s and holder["limit"] == 5' }], ['s', ['one inside the other', 'lồng vào nhau'], { truoc: 's = {"n": 1}\nwith changed(s, n=2):\n    with changed(s, n=3):\n        pass\n    s["m"] = s["n"]' }]],
  an: 3,
  goiY: [['Take a copy before the change.', 'Chép một bản trước khi đổi.'], ['`clear()` and `update(before)` bring the old content back without making a new dict.', '`clear()` và `update(before)` trả nội dung cũ về mà không tạo dict mới.']],
  loi: [['No `try`/`finally` around the `yield`: after an error the setting stays changed.', 'Thiếu `try`/`finally` quanh `yield`: có lỗi là cấu hình ở lại trạng thái đã đổi.'], ['`settings = before` at the end: that only changes the local name.', 'Viết `settings = before` ở cuối: chỉ đổi cái tên cục bộ.']],
  gt: ['Copy, change, `yield`, restore: the pattern works for settings, for the current folder, for environment variables. pytest has it ready-made as `monkeypatch` (Chapter 7).', 'Chép, đổi, `yield`, trả lại: khuôn này dùng được cho cấu hình, thư mục hiện tại, biến môi trường. pytest có sẵn thứ này tên là `monkeypatch` (Chương 7).'],
  kn: ['contextmanager', 'finally', 'dict'],
  sai: [['thiếu finally', CHANGED.replace('    try:\n        yield settings\n    finally:\n        settings.clear()\n        settings.update(before)', '    yield settings\n    settings.clear()\n    settings.update(before)')], ['không clear', CHANGED.replace('        settings.clear()\n', '')], ['before là tên thứ hai', CHANGED.replace('dict(settings)', 'settings')], ['gán lại tên', CHANGED.replace('        settings.clear()\n        settings.update(before)', '        settings = before')], ['quên yield giá trị', CHANGED.replace('yield settings', 'yield')], ['nuốt lỗi', CHANGED.replace('    finally:', '    except Exception:\n        pass\n    finally:')]],
  dung: [['class có __enter__', `class changed:\n    def __init__(self, settings, **new):\n        self.settings, self.new = settings, new\n\n    def __enter__(self):\n        self.before = self.settings.copy()\n        for key, value in self.new.items():\n            self.settings[key] = value\n        return self.settings\n\n    def __exit__(self, *error):\n        for key in list(self.settings):\n            del self.settings[key]\n        self.settings.update(self.before)\n        return False\n`]],
});

const D2 = ham({
  ten: ['The whole report or the old one', 'Báo cáo mới trọn vẹn, hoặc vẫn là bản cũ'], kho: 'MEDIUM', phut: 18,
  mo: ['The lines of the report come from a generator that may break in the middle. The file with the real name must never be incomplete.', 'Các dòng của báo cáo tới từ một generator có thể hỏng giữa chừng. Tệp mang tên thật không bao giờ được thiếu dở.'],
  yeu: [['`with whole_file(path) as f:` writes text (UTF-8) to a neighbour file `name.part` and gives it the real name at the end.', '`with whole_file(path) as f:` ghi chữ (UTF-8) vào tệp bên cạnh `tên.part` rồi cuối cùng mới đặt tên thật.'], ['After an error the old file is unchanged, the `.part` file is gone, and the error goes on. The same if there was no old file: then there is none.', 'Có lỗi thì tệp cũ giữ nguyên, tệp `.part` biến mất, và lỗi đi tiếp. Nếu trước đó chưa có tệp thì cũng không có tệp nào.'], ['`save_lines(path, lines)` writes every text of `lines` as one line and uses `whole_file`.', '`save_lines(path, lines)` ghi mỗi chuỗi trong `lines` thành một dòng và dùng `whole_file`.']],
  dau: `def whole_file(path):
    return open(path, "w", encoding="utf-8")


def save_lines(path, lines):
    with whole_file(path) as f:
        for line in lines:
            f.write(line + "\\n")
`,
  giai: `import os
from contextlib import contextmanager


@contextmanager
def whole_file(path):
    draft = path + ".part"
    try:
        with open(draft, "w", encoding="utf-8") as f:
            yield f
        os.replace(draft, path)               # reached only without an error
    finally:
        if os.path.exists(draft):             # nothing to do after a success
            os.remove(draft)


def save_lines(path, lines):
    with whole_file(path) as f:
        for line in lines:
            f.write(line + "\\n")
`,
  ca: [['(save_lines("a.txt", ["one", "two"]), open("a.txt", encoding="utf-8").read())', null, { mong: "(None, 'one\\ntwo\\n')" }], ['(open("a.txt", encoding="utf-8").read(), caught)', ['the source breaks in the middle', 'nguồn hỏng giữa chừng'], { truoc: 'save_lines("a.txt", ["old"])\ndef source():\n    yield "new 1"\n    raise ConnectionError("gone")\ntry:\n    save_lines("a.txt", source())\n    caught = None\nexcept ConnectionError as e:\n    caught = str(e)', mong: "('old\\n', 'gone')" }], ['sorted(name for name in __import__("os").listdir(".") if ".txt" in name)', ['no leftovers', 'không sót tệp nào'], { truoc: 'save_lines("a.txt", ["x"])\ntry:\n    save_lines("b.txt", [None])\nexcept TypeError:\n    pass' }], ['during', ['while writing, readers still see the old file', 'đang ghi mà người đọc vẫn thấy tệp cũ'], { truoc: 'save_lines("a.txt", ["old"])\nwith whole_file("a.txt") as f:\n    f.write("new")\n    f.flush()\n    during = open("a.txt", encoding="utf-8").read()' }], ['(open("d/tên.txt", encoding="utf-8").read(), __import__("os").listdir("d"))', ['a folder and Vietnamese letters', 'có thư mục và chữ Việt'], { truoc: 'import os\nos.mkdir("d")\nsave_lines("d/tên.txt", ["Huế"])' }]],
  an: 3,
  goiY: [['The replacing stands behind the inner `with`, so the file is closed before it gets its new name.', 'Bước thay tên nằm sau `with` bên trong, nhờ vậy tệp đã đóng rồi mới đổi tên.'], ['After a success the `.part` file is already gone, so ask `os.path.exists` before `os.remove`.', 'Ghi xong trót lọt thì tệp `.part` đã không còn, nên hãy hỏi `os.path.exists` trước khi `os.remove`.']],
  loi: [['Replacing in `finally`: then the half file wins after all.', 'Thay tên trong `finally`: thế là tệp dở dang vẫn thắng.'], ['One fixed name such as `draft.part` for all: two reports at the same time overwrite each other.', 'Dùng chung một tên cố định như `draft.part`: hai báo cáo chạy cùng lúc sẽ ghi đè nhau.']],
  gt: ['Everything that may fail happens to the neighbour file. The one step that people notice, the change of the name, cannot be done halfway.', 'Mọi thứ có thể hỏng đều xảy ra ở tệp bên cạnh. Bước duy nhất mà người khác nhìn thấy, là đổi tên, thì không thể làm dở.'],
  kn: ['os.replace', 'contextmanager', 'atomic'],
  sai: [['ghi thẳng', `def whole_file(path):\n    return open(path, "w", encoding="utf-8")\n\n\ndef save_lines(path, lines):\n    with whole_file(path) as f:\n        for line in lines:\n            f.write(line + "\\n")\n`], ['thay trong finally', `import os\nfrom contextlib import contextmanager\n\n\n@contextmanager\ndef whole_file(path):\n    try:\n        with open(path + ".part", "w", encoding="utf-8") as f:\n            yield f\n    finally:\n        os.replace(path + ".part", path)\n\n\ndef save_lines(path, lines):\n    with whole_file(path) as f:\n        for line in lines:\n            f.write(line + "\\n")\n`], ['sót .part', `import os\nfrom contextlib import contextmanager\n\n\n@contextmanager\ndef whole_file(path):\n    with open(path + ".part", "w", encoding="utf-8") as f:\n        yield f\n    os.replace(path + ".part", path)\n\n\ndef save_lines(path, lines):\n    with whole_file(path) as f:\n        for line in lines:\n            f.write(line + "\\n")\n`], ['nuốt lỗi', `import os\nfrom contextlib import contextmanager\n\n\n@contextmanager\ndef whole_file(path):\n    try:\n        with open(path + ".part", "w", encoding="utf-8") as f:\n            yield f\n        os.replace(path + ".part", path)\n    except Exception:\n        os.remove(path + ".part")\n\n\ndef save_lines(path, lines):\n    with whole_file(path) as f:\n        for line in lines:\n            f.write(line + "\\n")\n`]],
  dung: [['except rồi raise', `import os\nfrom contextlib import contextmanager\n\n\n@contextmanager\ndef whole_file(path):\n    draft = str(path) + ".part"\n    f = open(draft, "w", encoding="utf-8")\n    try:\n        yield f\n    except BaseException:\n        f.close()\n        os.remove(draft)\n        raise\n    f.close()\n    os.replace(draft, path)\n\n\ndef save_lines(path, lines):\n    with whole_file(path) as f:\n        f.writelines(f"{line}\\n" if isinstance(line, str) else line for line in lines)\n`]],
});
export default modun('py-5-2-context-manager', '5.2 Context managers', [D1, D2]);
