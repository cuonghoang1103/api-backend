import { ham, modun } from './_agents.mjs';

export default modun('agt-6-1-quyen-toi-thieu', '6.1 Doors around the tools', [
  ham({
    ten: ['Hang up the doors in a row', 'Treo các cánh cửa thành hàng'], kho: 'MEDIUM', phut: 18, kn: ['closures', 'function composition'],
    mo: ['A **door maker** gets the next function and gives back a new one: `maker(use)` → `door`, where `use(name, arguments)` returns a text. Write `chain(makers, use)`, which hangs up several of them.', 'Một **thợ làm cửa** nhận hàm phía sau và trả về một hàm mới: `maker(use)` → `door`, trong đó `use(name, arguments)` trả một chuỗi. Viết `chain(makers, use)` để treo nhiều cửa nối nhau.'],
    yeu: [['The **first** maker in the list gives the **outermost** door: it sees the call first and the result last.', 'Thợ **đầu tiên** trong danh sách làm cánh cửa **ngoài cùng**: nó thấy lời gọi trước nhất và thấy kết quả sau cùng.'], ['Without makers, `chain` gives back `use` itself. The list `makers` stays as it was.', 'Không có thợ nào thì `chain` trả lại chính `use`. Danh sách `makers` giữ nguyên như cũ.'], ['Then write `only(names)`, a maker: calls with other names give `"Error: x is not available"` and do not reach the inside.', 'Rồi viết `only(names)`, cũng là một thợ: lời gọi tên khác thì trả `"Error: x is not available"` và không lọt vào trong.']],
    dau: `def chain(makers, use):
    pass


def only(names):
    pass
`,
    giai: `def chain(makers, use):
    # the innermost door has to be built first
    for maker in reversed(makers):
        use = maker(use)
    return use


def only(names):
    def maker(use):
        def door(name, arguments):
            if name not in names:
                return f"Error: {name} is not available"
            return use(name, arguments)

        return door

    return maker
`,
    ca: [
      ['chain([say("a"), say("b")], use)("x", {})', ['which door is outside?', 'cửa nào ở ngoài?'], { truoc: 'def use(name, arguments):\n    return name\n\n\ndef say(mark):\n    return lambda use: lambda name, arguments: f"{mark}({use(name, arguments)})"', mong: "'a(b(x))'" }],
      ['chain([only({"find"})], use)("pay", {}), seen', ['refused, and the inside has seen nothing', 'bị từ chối, và bên trong không thấy gì'], { truoc: 'seen = []\n\n\ndef use(name, arguments):\n    seen.append(name)\n    return "ok"', mong: "('Error: pay is not available', [])" }],
      ['chain([only({"find", "pay"}), only({"find"})], use)("find", {"code": 7})', ['a call that is allowed everywhere', 'lời gọi cửa nào cũng cho'], { truoc: 'def use(name, arguments):\n    return f"{name} {arguments}"', mong: `"find {'code': 7}"` }],
      ['chain([], use) is use', ['no doors', 'không có cửa nào'], { truoc: 'def use(name, arguments):\n    return name', mong: 'True' }],
      ['chain([say("1"), only({"x"}), say("2"), say("3")], use)("y", {}), makers_left(M)', ['a refusal in the middle still goes out through the outer door; the list stays', 'bị từ chối ở giữa thì vẫn đi ra qua cửa ngoài; danh sách giữ nguyên'], { truoc: 'def use(name, arguments):\n    return name\n\n\ndef say(mark):\n    return lambda use: lambda name, arguments: f"{mark}({use(name, arguments)})"\n\n\nM = [only({"x"}), only({"y"})]\nchain(M, use)\nmakers_left = len', mong: "('1(Error: y is not available)', 2)" }],
    ], an: 2,
    goiY: [['Think of a coat, a pullover and a shirt: what is outside is put on last.', 'Hãy nghĩ tới áo khoác, áo len và áo sơ mi: thứ ở ngoài thì mặc sau cùng.'], ['`only` needs three levels: it takes the names, gives a maker, which gives a door.', '`only` cần ba tầng: nhận các tên, trả một thợ, thợ trả một cánh cửa.']],
    loi: [['Going through the makers in the given order: then the first one is innermost. With counting and rights this order makes a difference.', 'Đi qua các thợ theo thứ tự được đưa: khi đó thợ đầu lại ở trong cùng. Với việc đếm và phân quyền, thứ tự này có ý nghĩa.'], ['A `lambda` in a loop that uses the variable of the loop: all doors then see the last maker.', 'Dùng `lambda` trong vòng lặp mà lấy biến của vòng lặp: khi đó mọi cửa đều thấy thợ cuối cùng.']],
    gt: ['Why does the order matter? A counter outside the rights also counts refused calls, so nobody can try handles for free. Inside, it would only count what was allowed.', 'Vì sao thứ tự quan trọng? Bộ đếm nằm ngoài cửa quyền thì đếm cả lời gọi bị từ chối, nên không ai vặn thử tay nắm miễn phí được. Nằm trong thì nó chỉ đếm những gì được phép.'],
    sai: [['ngược thứ tự', `def chain(makers, use):
    for maker in makers:
        use = maker(use)
    return use


def only(names):
    return lambda use: lambda n, a: use(n, a) if n in names else f"Error: {n} is not available"
`], ['làm rồi mới kiểm', `def chain(makers, use):
    for maker in reversed(makers):
        use = maker(use)
    return use


def only(names):
    def maker(use):
        def door(name, arguments):
            result = use(name, arguments)
            return result if name in names else f"Error: {name} is not available"

        return door

    return maker
`], ['làm rỗng danh sách', `def chain(makers, use):
    while makers:
        use = makers.pop()(use)
    return use


def only(names):
    return lambda use: lambda n, a: use(n, a) if n in names else f"Error: {n} is not available"
`]],
    dung: [['reduce', `from functools import reduce


def chain(makers, use):
    return reduce(lambda inside, maker: maker(inside), makers[::-1], use)


def only(names):
    return lambda use: lambda n, a: use(n, a) if n in names else "Error: " + n + " is not available"
`], ['đệ quy', `def chain(makers, use):
    if not makers:
        return use
    first, *rest = makers
    return first(chain(rest, use))


class only:
    def __init__(self, names):
        self.names = names

    def __call__(self, use):
        def door(name, arguments):
            return use(name, arguments) if name in self.names else f"Error: {name} is not available"

        return door
`]],
  }),
  ham({
    ten: ['Whose loan is this?', 'Phiếu này của ai?'], kho: 'MEDIUM', phut: 18, kn: ['scope', 'indirect reference'],
    mo: ['At the desk stands member M01. A call may name a member directly, or a loan that **belongs** to a member. Write `outside(arguments, members, owner)`, which finds calls that reach beyond the job.', 'Đứng ở quầy là bạn đọc M01. Một lời gọi có thể nêu thẳng bạn đọc, hoặc nêu một phiếu mượn **thuộc về** một bạn đọc. Viết `outside(arguments, members, owner)` để tìm những lời gọi vượt ra ngoài việc này.'],
    yeu: [['`members` is a set of allowed members, `owner` a dict from a loan to its member. `arguments` may contain `member`, `loan`, both, or neither.', '`members` là set các bạn đọc được phép, `owner` là dict từ phiếu tới chủ của nó. `arguments` có thể chứa `member`, `loan`, cả hai, hoặc không cái nào.'], ['Return `""` if all is fine, otherwise the first problem: `member M02 is not part of this job` or `loan L7 is not part of this job` (member first).', 'Ổn thì trả `""`, không thì trả vấn đề đầu tiên: `member M02 is not part of this job` hoặc `loan L7 is not part of this job` (xét member trước).'], ['A loan that does not exist gets the **same** text as a foreign one.', 'Phiếu không tồn tại nhận **cùng** câu chữ với phiếu của người khác.']],
    dau: `def outside(arguments, members, owner):
    pass
`,
    giai: `def outside(arguments, members, owner):
    if "member" in arguments and arguments["member"] not in members:
        return f"member {arguments['member']} is not part of this job"
    # an unknown loan has the owner None, who is never at the desk
    if "loan" in arguments and owner.get(arguments["loan"]) not in members:
        return f"loan {arguments['loan']} is not part of this job"
    return ""
`,
    ca: [
      ['outside({"loan": "L1"}, {"M01"}, {"L1": "M01", "L7": "M02"})', ['his own loan', 'phiếu của chính mình'], { mong: "''" }],
      ['outside({"loan": "L7"}, {"M01"}, {"L1": "M01", "L7": "M02"})', ['a loan of somebody else', 'phiếu của người khác'], { mong: "'loan L7 is not part of this job'" }],
      ['outside({"loan": "L99"}, {"M01"}, {"L1": "M01"})', ['a loan that does not exist', 'phiếu không tồn tại'], { mong: "'loan L99 is not part of this job'" }],
      ['outside({"member": "M01", "loan": "L7"}, {"M01"}, {"L7": "M02"})', ['the right member, a foreign loan', 'đúng bạn đọc, sai phiếu'], { mong: "'loan L7 is not part of this job'" }],
      ['outside({"title": "Mèo"}, {"M01"}, {})', ['neither of the two', 'không có cái nào'], { mong: "''" }],
      ['outside({"member": "M02", "loan": "L99"}, set(), {}), outside({"member": None}, {"M01"}, {})', ['nobody at the desk; `None` as a member', 'quầy không có ai; bạn đọc là `None`'], { mong: "('member M02 is not part of this job', 'member None is not part of this job')" }],
    ], an: 3,
    goiY: [['Two independent questions, one after the other. The second one must be asked even if the first one was fine.', 'Hai câu hỏi độc lập, hỏi lần lượt. Câu thứ hai vẫn phải hỏi dù câu đầu đã ổn.'], ['`owner.get(loan)` gives `None` for an unknown loan.', '`owner.get(loan)` cho `None` với phiếu lạ.']],
    loi: [['Checking only `member`: `give_back(loan="L7")` contains no member at all and gets through.', 'Chỉ kiểm `member`: `give_back(loan="L7")` không hề có bạn đọc nào và lọt qua.'], ['“L99 does not exist” next to “L7 belongs to somebody else”: whoever tries numbers now learns which ones exist.', 'Báo “L99 không tồn tại” cạnh “L7 là của người khác”: ai thử lần lượt các số sẽ biết số nào có thật.']],
    gt: ['A right to one thing often leads to others: a loan leads to a member, a message to a parcel, a file to its folder. Ask for each argument whom it touches in the end.', 'Quyền với thứ này thường dẫn tới thứ khác: phiếu mượn dẫn tới bạn đọc, tin nhắn dẫn tới đơn hàng, tệp dẫn tới thư mục. Với mỗi tham số hãy hỏi: rốt cuộc nó đụng tới ai?'],
    sai: [['chỉ xem member', `def outside(arguments, members, owner):
    m = arguments.get("member")
    return f"member {m} is not part of this job" if m is not None and m not in members else ""
`], ['đúng member thì cho qua luôn', `def outside(arguments, members, owner):
    if "member" in arguments:
        m = arguments["member"]
        return "" if m in members else f"member {m} is not part of this job"
    if "loan" in arguments and owner.get(arguments["loan"]) not in members:
        return f"loan {arguments['loan']} is not part of this job"
    return ""
`], ['phiếu lạ thì bỏ qua', `def outside(arguments, members, owner):
    if "member" in arguments and arguments["member"] not in members:
        return f"member {arguments['member']} is not part of this job"
    loan = arguments.get("loan")
    if loan in owner and owner[loan] not in members:
        return f"loan {loan} is not part of this job"
    return ""
`]],
    dung: [['bảng người bị đụng', `def outside(arguments, members, owner):
    touched = {"member": lambda x: x, "loan": lambda x: owner.get(x, "nobody")}
    for kind, who in touched.items():
        if kind not in arguments:
            continue
        if who(arguments[kind]) not in members:
            return "%s %s is not part of this job" % (kind, arguments[kind])
    return ""
`]],
  }),
]);
