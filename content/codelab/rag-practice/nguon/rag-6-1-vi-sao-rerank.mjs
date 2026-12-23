import { ham, modun } from './_rag.mjs';

export default modun('rag-6-1-vi-sao-rerank', '6.1 Candidates in turn', [
  ham({
    ten: ['Take turns', 'Lấy lần lượt'], kho: 'EASY', phut: 12, kn: ['candidates', 'zip_longest'],
    mo: ['The judge may read ten candidates. Two searches offer their lists. Write `in_turn(a, b, n)`: first the best of `a`, then the best of `b`, then the second of `a` and so on, every id only once, at most `n`.', 'Giám khảo được đọc mười ứng viên. Hai cách tìm đưa ra hai danh sách. Viết `in_turn(a, b, n)`: trước là mã đầu của `a`, rồi mã đầu của `b`, rồi mã thứ hai của `a`, cứ thế, mỗi mã chỉ một lần, nhiều nhất `n` mã.'],
    yeu: [['If one list is at its end, go on with the other.', 'Một danh sách hết thì lấy tiếp danh sách kia.'], ['A double does not use up a place.', 'Mã trùng không chiếm chỗ.']],
    dau: `def in_turn(a, b, n):
    return (a + b)[:n]
`,
    giai: `from itertools import zip_longest


def in_turn(a, b, n):
    pairs = zip_longest(a, b)
    ids = (id for pair in pairs for id in pair if id is not None)
    return list(dict.fromkeys(ids))[:n]
`,
    ca: [
      ['in_turn(["a", "b", "c"], ["x", "a", "y"], 4)', ['a double in between', 'có mã trùng ở giữa'], { mong: "['a', 'x', 'b', 'c']" }],
      ['in_turn(["a"], ["x", "y", "z"], 10)', ['one list is short', 'một danh sách ngắn'], { mong: "['a', 'x', 'y', 'z']" }],
      ['in_turn(["a", "b"], ["a", "b"], 5)', ['the same lists', 'hai danh sách giống nhau'], { mong: "['a', 'b']" }],
      ['in_turn([], [], 3)', ['nothing', 'không có gì'], { mong: '[]' }],
      ['in_turn(list("abcdef"), list("uvwxyz"), 5)', ['cut at five', 'dừng ở năm'], { mong: "['a', 'u', 'b', 'v', 'c']" }],
    ], an: 2,
    goiY: [['`zip` stops at the shorter list, `zip_longest` fills up with `None`.', '`zip` dừng ở danh sách ngắn, `zip_longest` thì điền thêm `None`.'], ['`dict.fromkeys` throws out doubles and keeps the order.', '`dict.fromkeys` bỏ mã trùng mà giữ thứ tự.']],
    loi: [['Cutting to `n` before the doubles are gone: the judge gets eight instead of ten.', 'Cắt còn `n` trước khi bỏ mã trùng: giám khảo chỉ nhận tám thay vì mười.'], ['`zip`: the rest of the longer list is lost.', '`zip`: mất phần còn lại của danh sách dài.']],
    gt: ['Joined by points, a rule that one search puts in first place and the other does not know at all can sink to place seven. In turn it is certainly among the first two. For a judge who reads everything the order hardly matters; that it is **in** the list does.', 'Ghép theo điểm thì quy định mà một bên xếp hạng nhất, bên kia không biết tới, có thể chìm xuống hạng bảy. Lấy lần lượt thì nó chắc chắn ở trong hai chỗ đầu. Với một giám khảo đọc hết thì thứ tự gần như không quan trọng; quan trọng là nó **có mặt** trong danh sách.'],
    sai: [['cắt trước khi bỏ trùng', `from itertools import zip_longest


def in_turn(a, b, n):
    ids = [i for p in zip_longest(a, b) for i in p if i is not None][:n]
    return list(dict.fromkeys(ids))
`], ['zip dừng sớm', `def in_turn(a, b, n):
    return list(dict.fromkeys(i for p in zip(a, b) for i in p))[:n]
`]],
    dung: [['vòng lặp chỉ số', `def in_turn(a, b, n):
    out = []
    for i in range(max(len(a), len(b))):
        for x in (a, b):
            if i < len(x) and x[i] not in out and len(out) < n:
                out.append(x[i])
    return out
`]],
  }),
]);
