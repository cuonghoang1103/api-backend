/** 6.7 — soi lockfile. */
import { ham, modun } from './_py.mjs';

const SOI = `import re


def normal(name):
    return re.sub(r"[-_.]+", "-", name).lower()


def is_pinned(line):
    return re.fullmatch(r"[A-Za-z0-9._-]+(\\[[^\\]]*\\])?==[^*,\\s]+", line) is not None


def check(requirements, known):
    known = {normal(name) for name in known}
    found = []
    for number, line in enumerate(requirements.splitlines(), start=1):
        line = line.partition("#")[0].strip()
        if not line:
            continue
        name = normal(re.match(r"[A-Za-z0-9._-]*", line)[0])
        if "://" in line:
            found.append((number, "from an address"))
        elif name not in known:
            found.append((number, f"unknown name {name}"))
        elif not is_pinned(line):
            found.append((number, "not pinned"))
    return found
`;
const D1 = ham({
  ten: ['Read a foreign requirements.txt', 'Đọc requirements.txt của người lạ'], kho: 'MEDIUM', phut: 20,
  mo: ['A customer sends an old project with a `requirements.txt`. Before anybody types “install”, your check looks at it.', 'Khách gửi một dự án cũ có `requirements.txt`. Trước khi có ai gõ lệnh “cài”, bộ kiểm của bạn xem qua nó đã.'],
  yeu: [['`check(requirements, known)` returns a list of `(line number, reason)`; `known` is the list of names that your company has approved.', '`check(requirements, known)` trả về list các `(số dòng, lý do)`; `known` là danh sách tên gói công ty đã duyệt.'], ['Everything behind `#` is a comment; empty lines are ignored. The file contains no hashes (`--hash=…`) and no conditions (`; python_version …`) yet.', 'Mọi thứ sau `#` là chú thích; dòng trống bỏ qua. Tệp này chưa có mã băm (`--hash=…`) và chưa có điều kiện (`; python_version …`).'], ['Reasons, the first that applies: `from an address` if the line contains `://`; `unknown name x`; `not pinned` if the line is not `name==version` (`name[extra]==version` is allowed, `1.*` is not).', 'Lý do, lấy cái đầu tiên đúng: `from an address` nếu dòng có `://`; `unknown name x`; `not pinned` nếu dòng không phải `tên==phiên_bản` (cho phép `tên[phần_thêm]==phiên_bản`, không cho `1.*`).'], ['PyPI treats `Python_Dotenv`, `python.dotenv` and `python-dotenv` as one name: runs of `-`, `_`, `.` become one `-`, and capital letters do not matter. So does your check, also in the message.', 'PyPI coi `Python_Dotenv`, `python.dotenv` và `python-dotenv` là một tên: một dãy `-`, `_`, `.` thành một dấu `-`, và không phân biệt hoa thường. Bộ kiểm của bạn cũng vậy, kể cả trong lời báo.']],
  dau: `def check(requirements, known):
    found = []
    for number, line in enumerate(requirements.splitlines()):
        name = line.split("==")[0]
        if name not in known:
            found.append((number, f"unknown name {name}"))
    return found
`,
  giai: SOI,
  ca: [['check("httpx==0.29.0\\nreqeusts==2.32.0\\nopenpyxl>=3.1", ["httpx", "requests", "openpyxl"])', null, { mong: "[(2, 'unknown name reqeusts'), (3, 'not pinned')]" }], ['check("# tools\\n\\nhttpx==0.29.0  # for the partner\\n", ["httpx"])', ['comments and empty lines', 'chú thích và dòng trống'], { mong: '[]' }], ['check("Python_Dotenv==1.2.4\\npython.dotenv==1.2.4", ["python-dotenv"])', ['one name, several ways of writing', 'một tên, nhiều cách viết'], { mong: '[]' }], ['check("git+https://example.com/x.git\\nhttpx @ https://example.com/h.whl", ["httpx"])', ['installed from an address', 'cài từ một địa chỉ']], ['check("httpx\\nhttpx==0.*\\nhttpx[http2]==0.29.0\\nhttpx==0.29.0,>0", ["HTTPX"])', ['four ways of writing the version', 'bốn cách ghi phiên bản']], ['check("Foo_Bar", [])', ['the first reason counts, and the name in its normal form', 'lấy lý do đầu tiên, và tên ở dạng chuẩn']]],
  an: 3,
  goiY: [['`re.sub(r"[-_.]+", "-", name).lower()` is exactly the rule of PyPI.', '`re.sub(r"[-_.]+", "-", name).lower()` đúng là quy tắc của PyPI.'], ['`line.partition("#")[0]` cuts off the comment.', '`line.partition("#")[0]` cắt bỏ chú thích.'], ['Name first, then everything else: `re.match(r"[A-Za-z0-9._-]*", line)[0]`.', 'Lấy tên trước, phần còn lại tính sau: `re.match(r"[A-Za-z0-9._-]*", line)[0]`.']],
  loi: [['Normalising only one of the two lists.', 'Chỉ chuẩn hoá một trong hai danh sách.'], ['`"==" in line` as proof for a pinned version: `==0.*` is a range.', 'Coi `"==" in line` là bằng chứng đã ghim: `==0.*` là cả một khoảng.']],
  gt: ['The check finds the typing mistake (`reqeusts`) that a person reads over, and the versions that are different tomorrow. It does not replace a lock file with hashes; it helps you to get there from an old project.', 'Phép kiểm tìm ra lỗi gõ (`reqeusts`) mà mắt người lướt qua, và những phiên bản mà ngày mai sẽ khác. Nó không thay được lockfile có mã băm; nó giúp bạn đi từ dự án cũ tới đó.'],
  kn: ['requirements', 'normalisation', 'typosquatting'],
  sai: [['không chuẩn hoá danh sách', SOI.replace('{normal(name) for name in known}', 'set(known)')], ['chỉ lower', SOI.replace('re.sub(r"[-_.]+", "-", name).lower()', 'name.lower()')], ['cho 0.*', SOI.replace('[^*,\\s]+', '\\S+')], ['không xét địa chỉ trước', SOI.replace('if "://" in line:', 'if "://" in line and name in known:')], ['chú thích', SOI.replace('line.partition("#")[0].strip()', 'line.strip()')], ['đếm từ 0', SOI.replace('start=1', 'start=0')], ['không cho extra', SOI.replace('(\\[[^\\]]*\\])?', '')], ['nhiều lý do cùng lúc', SOI.replace('        elif not is_pinned(line):', '        if not is_pinned(line) and "://" not in line:')], ['dấu phẩy', SOI.replace('[^*,\\s]+', '[^*\\s]+')]],
  dung: [['tách tay', `def normal(name):\n    out = ""\n    for ch in name.lower():\n        if ch in "-_.":\n            if not out.endswith("-"):\n                out += "-"\n        else:\n            out += ch\n    return out\n\n\ndef check(requirements, known):\n    ok = [normal(k) for k in known]\n    res = []\n    n = 0\n    for raw in requirements.split("\\n"):\n        n += 1\n        line = raw.split("#")[0].strip()\n        if line == "":\n            continue\n        if "://" in line:\n            res.append((n, "from an address"))\n            continue\n        name = ""\n        for ch in line:\n            if not (ch.isalnum() or ch in "-_."):\n                break\n            name += ch\n        rest = line[len(name):]\n        if rest.startswith("["):\n            rest = rest[rest.index("]") + 1:]\n        if normal(name) not in ok:\n            res.append((n, "unknown name " + normal(name)))\n        elif not rest.startswith("==") or "*" in rest or "," in rest or " " in rest:\n            res.append((n, "not pinned"))\n    return res\n`]],
});
export default modun('py-6-7-an-toan-cai-goi', '6.7 Safe requirements', [D1]);
