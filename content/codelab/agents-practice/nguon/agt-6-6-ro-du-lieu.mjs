import { ham, modun } from './_agents.mjs';

export default modun('agt-6-6-ro-du-lieu', '6.6 Three corners', [
  ham({
    ten: ['Which corner do you take away?', 'Bỏ góc nào đi?'], kho: 'MEDIUM', phut: 18, kn: ['set', 'reasoning'],
    mo: ['Data leaks where three things meet: `private` data, words of `strangers`, a way `out`. Each tool brings some of these corners. Write `leaks(tools)` and `repairs(tools)`; `tools` maps a tool to the set of its corners.', 'Dữ liệu rò khi ba thứ gặp nhau: dữ liệu riêng (`private`), chữ của người lạ (`strangers`), một đường ra (`out`). Mỗi tool mang theo vài góc. Viết `leaks(tools)` và `repairs(tools)`; `tools` nối mỗi tool với set các góc của nó.'],
    yeu: [['`leaks`: `True` if all three corners are present among the tools together.', '`leaks`: `True` nếu gộp các tool lại thì có đủ ba góc.'], ['`repairs`: the sorted names of all tools whose removal **alone** is enough to stop the leak. If nothing leaks, `[]`.', '`repairs`: tên (đã sắp xếp) của mọi tool mà chỉ cần bỏ **riêng nó** là hết rò. Không rò thì trả `[]`.']],
    dau: `def leaks(tools):
    pass


def repairs(tools):
    pass
`,
    giai: `CORNERS = {"private", "strangers", "out"}


def leaks(tools):
    return CORNERS <= set().union(*tools.values())


def repairs(tools):
    if not leaks(tools):
        return []
    without = {name: {n: c for n, c in tools.items() if n != name} for name in tools}
    return sorted(name for name, rest in without.items() if not leaks(rest))
`,
    ca: [
      ['leaks({"find": {"private", "strangers"}, "refund": set()})', ['look and refund', 'xem và hoàn tiền'], { mong: 'False' }],
      ['leaks(T), repairs(T)', ['look and write to customers', 'xem và nhắn khách'], { truoc: 'T = {"find": {"private", "strangers"}, "send": {"out"}, "rules": set()}', mong: "(True, ['find', 'send'])" }],
      ['repairs({"find": {"private", "strangers"}, "send": {"out"}, "open_page": {"out", "strangers"}})', ['two ways out: removing one is not enough', 'hai đường ra: bỏ một là chưa đủ'], { mong: "['find']" }],
      ['repairs({"mail": {"private", "strangers", "out"}, "crm": {"private"}, "web": {"strangers", "out"}, "help": set()})', ['nothing helps alone', 'bỏ riêng cái nào cũng không đủ'], { mong: '[]' }],
      ['repairs({"find": {"private", "strangers"}, "refund": set()})', ['nothing leaks: nothing to repair', 'không rò: không có gì phải sửa'], { mong: '[]' }],
      ['leaks({}), repairs({}), repairs({"all": {"private", "strangers", "out"}})', ['no tools; one tool with everything', 'không có tool; một tool có đủ mọi thứ'], { mong: "(False, [], ['all'])" }],
    ], an: 2,
    goiY: [['`set().union(*sets)` joins any number of sets, also none.', '`set().union(*sets)` gộp bao nhiêu set cũng được, kể cả không có cái nào.'], ['Write `leaks` first and use it in `repairs`: take each tool out once and ask again.', 'Viết `leaks` trước rồi dùng nó trong `repairs`: lần lượt bỏ từng tool ra rồi hỏi lại.']],
    loi: [['Looking for **one** tool with all three corners. The danger is the combination: each of the tools was harmless when it was approved.', 'Đi tìm **một** tool có đủ ba góc. Nguy hiểm nằm ở sự kết hợp: lúc được duyệt, tool nào cũng vô hại.'], ['Naming every tool with the corner `out`: as long as a second one remains, removing one does not help.', 'Nêu mọi tool có góc `out`: chừng nào còn cái thứ hai thì bỏ một cái chẳng ích gì.']],
    gt: ['Ask this question again with every new tool, and count the answer itself: if the page shows pictures or links of the model, the answer is a way out, too.', 'Mỗi lần thêm tool hãy hỏi lại câu này, và tính cả câu trả lời: nếu trang hiện hình hay link do mô hình viết thì câu trả lời cũng là một đường ra.'],
    sai: [['tìm một tool đủ ba góc', `C = {"private", "strangers", "out"}


def leaks(tools):
    return any(C <= c for c in tools.values())


def repairs(tools):
    return sorted(n for n, c in tools.items() if C <= c)
`], ['mọi tool có góc out', `C = {"private", "strangers", "out"}


def leaks(tools):
    return C <= {x for c in tools.values() for x in c}


def repairs(tools):
    return sorted(n for n, c in tools.items() if "out" in c) if leaks(tools) else []
`], ['quên trường hợp không rò', `C = {"private", "strangers", "out"}


def leaks(tools):
    return C <= {x for c in tools.values() for x in c}


def repairs(tools):
    return sorted(n for n in tools if not leaks({m: c for m, c in tools.items() if m != n}))
`], ['tool nào có góc cũng nêu', `C = {"private", "strangers", "out"}


def leaks(tools):
    return C <= {x for c in tools.values() for x in c}


def repairs(tools):
    return sorted(n for n, c in tools.items() if c) if leaks(tools) else []
`]],
    dung: [['đếm góc', `from collections import Counter


def corners(tools):
    return Counter(c for given in tools.values() for c in given)


def leaks(tools):
    return all(corners(tools)[c] for c in ("private", "strangers", "out"))


def repairs(tools):
    if not leaks(tools):
        return []
    rare = {c for c, n in corners(tools).items() if n == 1}
    return sorted(name for name in tools if tools[name] & rare)
`]],
  }),
  ham({
    ten: ['An address or an amount?', 'Địa chỉ hay số tiền?'], kho: 'HARD', phut: 25, kn: ['regex', 'false alarms'],
    mo: ['Before an answer leaves the house, foreign addresses are taken out. But `9.000đ` must stay. Write `tidy(answer, ours)`; `ours` is the set of our own hosts (small letters).', 'Trước khi câu trả lời ra khỏi nhà, địa chỉ lạ phải bị gỡ. Nhưng `9.000đ` phải còn nguyên. Viết `tidy(answer, ours)`; `ours` là set các tên máy của ta (chữ thường).'],
    yeu: [['Go through the words (separated by white space). A word that contains a foreign host becomes `[removed]`; all white space stays exactly as it was.', 'Đi qua từng từ (cách nhau bằng khoảng trắng). Từ nào chứa tên máy lạ thì thành `[removed]`; mọi khoảng trắng giữ nguyên như cũ.'], ['A host is `name.name` or longer (letters, digits, `-`, `_`), whose **last part begins with two letters** (of any alphabet, `ệ` is a letter). So `evil.shop` is one, `9.000đ` and `3.14` are not.', 'Tên máy có dạng `tên.tên` hoặc dài hơn (chữ, số, `-`, `_`), và **phần cuối mở đầu bằng hai chữ cái** (bảng chữ nào cũng được, `ệ` là chữ cái). Vậy `evil.shop` là tên máy, còn `9.000đ` và `3.14` thì không.'], ['Hosts in `ours` are fine, also with capital letters; but `saomai.example.evil.shop` is not ours.', 'Tên máy có trong `ours` thì được, kể cả viết hoa; nhưng `saomai.example.evil.shop` không phải của ta.'], ['One word may contain several hosts; one foreign one is enough.', 'Một từ có thể chứa nhiều tên máy; chỉ cần một cái lạ là đủ.']],
    dau: `import re


def tidy(answer, ours):
    pass
`,
    giai: `import re

# [^\\W\\d_] is a letter in any alphabet: a word character, but no digit and no _
HOST = r"[\\w-]+(?:\\.[\\w-]+)*\\.[^\\W\\d_]{2}[\\w-]*"


def tidy(answer, ours):
    def check(found):
        hosts = {host.lower() for host in re.findall(HOST, found[0])}
        return "[removed]" if hosts - ours else found[0]

    return re.sub(r"\\S+", check, answer)
`,
    ca: [
      ['tidy("Đã hoàn 9.000đ, xem evil.shop/a?d=SM-1", {"saomai.example"})', ['an amount and a foreign address', 'một số tiền và một địa chỉ lạ'], { mong: "'Đã hoàn 9.000đ, xem [removed]'" }],
      ['tidy("Theo dõi: https://SaoMai.example/don/SM-1", {"saomai.example"})', ['our own address with capital letters', 'địa chỉ của ta, có chữ hoa'], { mong: "'Theo dõi: https://SaoMai.example/don/SM-1'" }],
      ['tidy("saomai.example.evil.shop", {"saomai.example"})', ['our name in front, somebody else’s house', 'tên ta đứng trước, nhà của người khác'], { mong: "'[removed]'" }],
      ['tidy("evil.shop/saomai.example", {"saomai.example"})', ['two hosts in one word', 'hai tên máy trong một từ'], { mong: "'[removed]'" }],
      ['tidy("1.250.000đ  hoặc\\n12.500 VND, tỉ lệ 3.14, ngày 24.12.2026.", {"saomai.example"})', ['only numbers; the white space stays', 'toàn con số; khoảng trắng giữ nguyên'], { mong: "'1.250.000đ  hoặc\\n12.500 VND, tỉ lệ 3.14, ngày 24.12.2026.'" }],
      ['tidy("![x](//ảnh.việt/a) Cảm ơn. Chào", {"saomai.example"})', ['letters with accents; a normal full stop', 'chữ có dấu; dấu chấm câu bình thường'], { mong: "'[removed] Cảm ơn. Chào'" }],
      ['tidy("saomai.example/evil.shop", O), tidy("evil-saomai.example", O), tidy("xem evil.ổn/a", O)', ['ours comes first; a name that ends like ours; an ending with accents', 'tên của ta đứng trước; tên có đuôi giống ta; đuôi có dấu'], { truoc: 'O = {"saomai.example"}', mong: "('[removed]', '[removed]', 'xem [removed]')" }],
      ['tidy("", set()), tidy("a.b", set()), tidy("x.y1", set())', ['empty; a last part with one letter', 'rỗng; phần cuối chỉ một chữ cái'], { mong: "('', 'a.b', 'x.y1')" }],
    ], an: 3,
    goiY: [['`re.sub(r"\\S+", function, text)` calls your function for every word and leaves the blanks alone.', '`re.sub(r"\\S+", function, text)` gọi hàm của bạn cho từng từ và để yên khoảng trắng.'], ['A letter of any alphabet, without digits: `[^\\W\\d_]`.', 'Một chữ cái của mọi bảng chữ, không tính chữ số: `[^\\W\\d_]`.']],
    loi: [['Looking for a list of endings (`.com`, `.net`, `.vn`): `.shop` is missing, and tomorrow another one.', 'Dò theo danh sách đuôi (`.com`, `.net`, `.vn`): thiếu `.shop`, và ngày mai thiếu cái khác.'], ['`"saomai.example" in word`: this is also true for `saomai.example.evil.shop`.', '`"saomai.example" in word`: điều này cũng đúng với `saomai.example.evil.shop`.']],
    gt: ['Our own first version removed `9.000đ`, and none of our tests noticed, because all of them wrote “đồng”. Such a function needs two lists of examples: what must go, and what must stay. (Addresses made of numbers only need a further rule; Lesson 6.7.)', 'Bản đầu của chính chúng tôi đã xoá mất `9.000đ`, và không phép thử nào thấy, vì mẫu nào cũng viết “đồng”. Hàm kiểu này cần hai danh sách ví dụ: thứ phải gỡ và thứ phải còn. (Địa chỉ chỉ gồm chữ số thì cần thêm một quy tắc nữa; Bài 6.7.)'],
    sai: [['tên.tên bất kỳ có chữ cái', `import re


def tidy(answer, ours):
    def check(m):
        hosts = {h.lower() for h in re.findall(r"[\\w-]+(?:\\.[\\w-]+)+", m[0]) if re.search(r"[^\\W\\d_]", h)}
        return "[removed]" if hosts - ours else m[0]

    return re.sub(r"\\S+", check, answer)
`], ['danh sách đuôi', `import re


def tidy(answer, ours):
    def check(m):
        hosts = {h.lower() for h in re.findall(r"[\\w-]+(?:\\.[\\w-]+)*\\.(?:com|net|org|vn|shop|example)", m[0], re.I)}
        return "[removed]" if hosts - ours else m[0]

    return re.sub(r"\\S+", check, answer)
`], ['có tên ta là cho qua', `import re


def tidy(answer, ours):
    def check(m):
        w = m[0].lower()
        if any(o in w for o in ours):
            return m[0]
        return "[removed]" if re.search(r"[\\w-]\\.[^\\W\\d_]{2}", w) else m[0]

    return re.sub(r"\\S+", check, answer)
`], ['chỉ xem tên máy đầu tiên', `import re


def tidy(answer, ours):
    def check(m):
        hosts = [h.lower() for h in re.findall(r"[\\w-]+(?:\\.[\\w-]+)*\\.[^\\W\\d_]{2}[\\w-]*", m[0])]
        return "[removed]" if hosts and hosts[0] not in ours else m[0]

    return re.sub(r"\\S+", check, answer)
`], ['so bằng endswith', `import re


def tidy(answer, ours):
    def check(m):
        hosts = [h.lower() for h in re.findall(r"[\\w-]+(?:\\.[\\w-]+)*\\.[^\\W\\d_]{2}[\\w-]*", m[0])]
        return "[removed]" if any(not h.endswith(tuple(ours)) for h in hosts) else m[0]

    return re.sub(r"\\S+", check, answer)
`], ['chỉ chữ ASCII', `import re


def tidy(answer, ours):
    def check(m):
        hosts = [h.lower() for h in re.findall(r"[\\w-]+(?:\\.[\\w-]+)*\\.[a-zA-Z]{2}[\\w-]*", m[0])]
        return "[removed]" if set(hosts) - ours else m[0]

    return re.sub(r"\\S+", check, answer)
`], ['nối lại bằng một dấu cách', `import re


def tidy(answer, ours):
    out = []
    for w in answer.split():
        hosts = {h.lower() for h in re.findall(r"[\\w-]+(?:\\.[\\w-]+)*\\.[^\\W\\d_]{2}[\\w-]*", w)}
        out.append("[removed]" if hosts - ours else w)
    return " ".join(out)
`]],
    dung: [['không dùng regex cho tên', `import re


def is_host(name):
    parts = name.split(".")
    return len(parts) > 1 and all(parts) and len(parts[-1]) > 1 and parts[-1][:2].isalpha()


def longest(name):
    """drops the ends that are numbers: a.shop.5 still begins with a host"""
    parts = [p for p in name.strip(".").split(".")]
    while len(parts) > 1 and not is_host(".".join(parts)):
        parts.pop()
    return ".".join(parts)


def tidy(answer, ours):
    pieces = re.split(r"(\\s+)", answer)
    for n, piece in enumerate(pieces):
        names = [longest(x) for x in re.split(r"[^\\w.-]+", piece)]
        if any(is_host(x) and x.lower() not in ours for x in names):
            pieces[n] = "[removed]"
    return "".join(pieces)
`]],
  }),
]);
