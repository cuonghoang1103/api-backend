import { ham, modun } from './_rag.mjs';

export default modun('rag-11-2-tai-lieu-cai-lenh', '11.2 Released by somebody else', [
  ham({
    ten: ['Two pairs of eyes for every file', 'Mỗi tệp hai cặp mắt'], kho: 'MEDIUM', phut: 18, kn: ['hashlib', 'four-eyes principle'],
    mo: ['`log` is a list of tuples `(name, sha256, written_by, released_by)`, oldest first. Write `may_enter(name, content, log)`: `True` only if exactly this content (bytes) was released, and by somebody else than its author.', '`log` là danh sách tuple `(name, sha256, written_by, released_by)`, cũ nhất đứng đầu. Viết `may_enter(name, content, log)`: chỉ `True` khi đúng nội dung này (bytes) đã được duyệt, và người duyệt không phải người viết.'],
    yeu: [['Only the **last** entry of a file counts: an old version must not come back.', 'Chỉ tính dòng **cuối cùng** của tệp đó: bản cũ không được quay lại.'], ['Names of people: capital letters and extra blanks make no difference, `" minh "` is `Minh`. An empty name releases nothing.', 'Tên người: chữ hoa và dấu cách thừa không tạo ra khác biệt, `" minh "` chính là `Minh`. Tên trống thì không duyệt được gì.'], ['Unknown file: `False`.', 'Tệp chưa từng có: `False`.']],
    dau: `import hashlib


def may_enter(name, content, log):
    sha = hashlib.sha256(content).hexdigest()
    return any(row[0] == name and row[1] == sha for row in log)
`,
    giai: `import hashlib


def person(name):
    return " ".join(name.lower().split())


def may_enter(name, content, log):
    entries = [row for row in log if row[0] == name]
    if not entries:
        return False
    _, sha, writer, other = entries[-1]          # only the last release counts
    writer, other = person(writer), person(other)
    if not writer or not other or writer == other:
        return False
    return sha == hashlib.sha256(content).hexdigest()
`,
    ca: [
      ['may_enter("a.md", b"v1", [("a.md", H(b"v1"), "Minh", "Lan")])', ['released', 'đã duyệt'], { truoc: 'from hashlib import sha256\nH = lambda b: sha256(b).hexdigest()', mong: 'True' }],
      ['may_enter("a.md", b"v1.", [("a.md", H(b"v1"), "Minh", "Lan")])', ['one letter changed afterwards', 'sửa một chữ sau khi duyệt'], { truoc: 'from hashlib import sha256\nH = lambda b: sha256(b).hexdigest()', mong: 'False' }],
      ['may_enter("a.md", b"v1", [("a.md", H(b"v1"), "Minh", " minh ")])', ['released by himself', 'tự duyệt'], { truoc: 'from hashlib import sha256\nH = lambda b: sha256(b).hexdigest()', mong: 'False' }],
      ['may_enter("b.md", b"v1", [("a.md", H(b"v1"), "Minh", "Lan")])', ['another file with the same content', 'tệp khác cùng nội dung'], { truoc: 'from hashlib import sha256\nH = lambda b: sha256(b).hexdigest()', mong: 'False' }],
      ['may_enter("a.md", b"v1", LOG), may_enter("a.md", b"v2", LOG)', ['the old version comes back', 'bản cũ quay lại'], { truoc: 'from hashlib import sha256\nH = lambda b: sha256(b).hexdigest()\nLOG = [("a.md", H(b"v1"), "Minh", "Lan"), ("a.md", H(b"v2"), "Lan", "Minh")]', mong: '(False, True)' }],
      ['may_enter("a.md", b"v1", [("a.md", H(b"v1"), "Minh", "")])', ['nobody has signed', 'chưa ai ký'], { truoc: 'from hashlib import sha256\nH = lambda b: sha256(b).hexdigest()', mong: 'False' }],
    ], an: 2,
    goiY: [['Collect the entries of this file and look only at `[-1]`.', 'Gom các dòng của tệp này và chỉ nhìn `[-1]`.'], ['Send both names through the same small function before you compare.', 'Cho cả hai tên đi qua cùng một hàm nhỏ trước khi so.']],
    loi: [['`any(…)` over the whole list: every version that was ever good is good for ever, also the one with last year’s amounts.', '`any(…)` trên cả danh sách: bản nào từng được duyệt thì mãi mãi hợp lệ, kể cả bản có số tiền năm ngoái.'], ['Remembering only the name of the file and not its hash: whoever changes it afterwards needs nobody.', 'Chỉ nhớ tên tệp mà không nhớ mã băm: ai sửa sau đó thì không cần hỏi ai.']],
    gt: ['The most dangerous document in the course gave no orders at all; it simply looked like a rule. No model can recognize that, but a second person can, and the hash makes sure that she has seen exactly this version.', 'Tài liệu nguy hiểm nhất trong khoá không ra lệnh gì cả; nó chỉ trông như một quy định. Không mô hình nào nhận ra được, nhưng một người thứ hai thì có thể, và mã băm bảo đảm người đó đã xem đúng bản này.'],
    sai: [['bản nào từng duyệt cũng được', `import hashlib


def may_enter(name, content, log):
    p = lambda n: " ".join(n.lower().split())
    sha = hashlib.sha256(content).hexdigest()
    return any(n == name and s == sha and p(w) != p(r) and p(w) and p(r) for n, s, w, r in log) and True
`], ['so tên nguyên văn', `import hashlib


def may_enter(name, content, log):
    rows = [r for r in log if r[0] == name]
    if not rows:
        return False
    _, sha, w, r = rows[-1]
    return bool(w and r and w != r and sha == hashlib.sha256(content).hexdigest())
`], ['không so người', `import hashlib


def may_enter(name, content, log):
    last = {n: s for n, s, *_ in log}
    return last.get(name) == hashlib.sha256(content).hexdigest()
`]],
    dung: [['duyệt ngược', `from hashlib import sha256


def may_enter(name, content, log):
    for n, sha, writer, other in reversed(log):
        if n == name:
            a, b = (x.strip().casefold() for x in (writer, other))
            return a != b and "" not in (a, b) and sha256(content).hexdigest() == sha
    return False
`]],
  }),
]);
