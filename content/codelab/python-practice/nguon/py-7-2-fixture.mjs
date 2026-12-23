/** 7.2 — fixture: test không làm phiền nhau. */
import { ham, modun, chayPytest } from './_py.mjs';

const BOX = `import csv


class Box:
    """The inbox of one day: add() writes a row, total() reads the file again."""

    def __init__(self, path):
        self.path = path
        if not path.exists():
            path.write_text("code;amount\\n", encoding="utf-8")

    def add(self, code, amount):
        with self.path.open("a", encoding="utf-8") as f:
            f.write(f"{code};{amount}\\n")

    def total(self):
        with self.path.open(encoding="utf-8", newline="") as f:
            return sum(int(row["amount"]) for row in csv.DictReader(f, delimiter=";"))
`;
const hong = (a, b) => { const r = BOX.replace(a, b); if (r === BOX) throw new Error(`bản hỏng trùng bản đúng: ${a}`); return { 'box.py': r }; };
const G = `import pytest
from box import Box


@pytest.fixture
def box(tmp_path):
    return Box(tmp_path / "day.csv")


def test_empty(box):
    assert box.total() == 0


def test_add(box):
    box.add("SM-1", 5000)
    box.add("SM-2", 700)
    assert box.total() == 5700


def test_survives_a_restart(box):
    box.add("SM-1", 5000)
    assert Box(box.path).total() == 5000
`;
const T = chayPytest('test_box.py'); const R = chayPytest('test_box.py::test_survives_a_restart', 'test_box.py::test_add', 'test_box.py::test_empty');
const D1 = ham({
  ten: ['Tests that disturb each other', 'Những test làm phiền nhau'], kho: 'MEDIUM', phut: 15, can: ['pytest'], tepChinh: 'test_box.py',
  mo: ['The three tests below are green today. In another order, or alone, or when started twice, they are red, because all of them use one file in the current folder. Give every test a box of its own.', 'Ba test dưới đây hôm nay xanh. Đổi thứ tự, chạy riêng, hoặc chạy hai lần thì đỏ, vì cả ba dùng chung một tệp ở thư mục hiện tại. Hãy cho mỗi test một cái hộp riêng.'],
  yeu: [['Write a fixture `box`; keep the names `test_empty`, `test_add`, `test_survives_a_restart` and what they check.', 'Viết fixture `box`; giữ nguyên các tên `test_empty`, `test_add`, `test_survives_a_restart` và điều chúng kiểm.'], ['Green in the given order, in the reverse order, each one alone, and in a second run.', 'Xanh khi chạy theo thứ tự có sẵn, theo thứ tự ngược lại, từng test một, và khi chạy lần hai.'], ['No file may be left behind in the current folder.', 'Không để lại tệp nào ở thư mục hiện tại.'], ['The tests must still find a broken `Box`.', 'Test vẫn phải phát hiện được `Box` bị hỏng.']],
  dau: { 'test_box.py': `from pathlib import Path

from box import Box

box = Box(Path("day.csv"))


def test_empty():
    assert box.total() == 0


def test_add():
    box.add("SM-1", 5000)
    box.add("SM-2", 700)
    assert box.total() == 5700


def test_survives_a_restart():
    assert Box(Path("day.csv")).total() == 5700
` },
  giai: { 'test_box.py': G },
  tepDe: { 'box.py': BOX },
  ca: [[T, ['the given order', 'thứ tự có sẵn'], { mong: '0' }], [R, ['the reverse order', 'thứ tự ngược lại'], { mong: '0' }], [`[${['test_empty', 'test_add', 'test_survives_a_restart'].map((t) => chayPytest('test_box.py::' + t)).join(', ')}]`, ['each one alone', 'từng test một'], { mong: '[0, 0, 0]' }], [`(${T}, __import__("os").path.exists("day.csv"))`, ['nothing is left behind', 'không để lại gì'], { mong: '(0, False)' }], [T, ['caught: a restart empties the file', 'bắt được: mở lại thì tệp bị xoá trắng'], { tepThem: hong('        if not path.exists():\n            path', '        path'), mong: '1' }], [T, ['caught: only the last row counts', 'bắt được: chỉ tính dòng cuối'], { tepThem: hong('return sum(int(row["amount"]) for row in csv.DictReader(f, delimiter=";"))', 'return max([int(row["amount"]) for row in csv.DictReader(f, delimiter=";")], default=0)'), mong: '1' }]],
  an: 2,
  goiY: [['`def box(tmp_path): return Box(tmp_path / "day.csv")` with `@pytest.fixture` above it.', '`def box(tmp_path): return Box(tmp_path / "day.csv")`, phía trên có `@pytest.fixture`.'], ['The third test may not rely on the second one any more; it has to add its row itself.', 'Test thứ ba không được dựa vào test thứ hai nữa; nó phải tự thêm dòng của mình.']],
  loi: [['A fixture with `scope="module"`: again one box for all.', 'Fixture có `scope="module"`: lại là một hộp dùng chung.'], ['Deleting the file at the end: after a red test nobody deletes it.', 'Xoá tệp ở cuối: test đỏ thì chẳng ai xoá.']],
  gt: ['Each test builds its own small world in `tmp_path`. Only then may a tool run them in parallel or in random order, and only then does a red test tell you something about the code and not about its neighbour.', 'Mỗi test tự dựng một thế giới nhỏ trong `tmp_path`. Chỉ khi đó công cụ mới chạy được song song hay theo thứ tự ngẫu nhiên, và chỉ khi đó một test đỏ mới nói về mã chứ không phải về test bên cạnh.'],
  kn: ['fixture', 'tmp_path', 'isolation'],
  sai: [['phạm vi module', { 'test_box.py': G.replace('@pytest.fixture\ndef box(tmp_path):\n    return Box(tmp_path / "day.csv")', '@pytest.fixture(scope="module")\ndef box(tmp_path_factory):\n    return Box(tmp_path_factory.mktemp("d") / "day.csv")') }], ['thư mục hiện tại', { 'test_box.py': G.replace('def box(tmp_path):\n    return Box(tmp_path / "day.csv")', 'def box():\n    from pathlib import Path\n    path = Path("day.csv")\n    path.unlink(missing_ok=True)\n    return Box(path)') }], ['bỏ test khởi động lại', { 'test_box.py': G.replace('Box(box.path).total() == 5000', 'box.total() == 5000') }], ['kiểm một dòng', { 'test_box.py': G.replace('    box.add("SM-2", 700)\n    assert box.total() == 5700', '    assert box.total() == 5000') }]],
  dung: [['chdir và yield', { 'test_box.py': `from pathlib import Path\n\nimport pytest\nfrom box import Box\n\n\n@pytest.fixture\ndef box(tmp_path, monkeypatch):\n    monkeypatch.chdir(tmp_path)\n    yield Box(Path("day.csv").absolute())\n\n\ndef test_empty(box):\n    assert not box.total()\n\n\ndef test_add(box):\n    for n in (1, 2, 3):\n        box.add("SM", n)\n    assert box.total() == 6\n\n\ndef test_survives_a_restart(box):\n    box.add("SM", 9)\n    again = Box(box.path)\n    assert again.total() == 9\n` }]],
});
export default modun('py-7-2-fixture', '7.2 Fixtures', [D1]);
