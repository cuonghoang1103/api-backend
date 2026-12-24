import { ham, modun } from './_rag.mjs';

export default modun('rag-5-3-ket-hop-diem', '5.3 Join lists by place', [
  ham({
    ten: ['Reciprocal rank fusion with weights', 'Ghép hạng có trọng số'], kho: 'MEDIUM', phut: 18, kn: ['RRF', 'defaultdict'],
    mo: ['Write `fuse(lists, weights=None, k=60)`. `lists` holds several lists of ids, best first. An id at place `n` of a list gets `weight / (k + n)` points from it. Give all ids, most points first.', 'Viết `fuse(lists, weights=None, k=60)`. `lists` gồm nhiều danh sách mã, tốt nhất đứng đầu. Mã ở hạng `n` của một danh sách được `trọng số / (k + n)` điểm từ danh sách đó. Trả về mọi mã, nhiều điểm nhất đứng đầu.'],
    yeu: [['Without `weights` each list counts 1.', 'Không ghi `weights` thì danh sách nào cũng tính 1.'], ['The first place is 1, not 0.', 'Hạng đầu là 1, không phải 0.'], ['Equal points: by id. A list with weight 0 brings no ids into the result.', 'Bằng điểm thì xếp theo mã. Danh sách có trọng số 0 không đưa mã nào vào kết quả.']],
    dau: `def fuse(lists, weights=None, k=60):
    pass
`,
    giai: `def fuse(lists, weights=None, k=60):
    points = {}
    for found, weight in zip(lists, weights or [1] * len(lists), strict=True):
        if weight == 0:
            continue
        for place, id in enumerate(found, start=1):
            points[id] = points.get(id, 0) + weight / (k + place)
    return sorted(points, key=lambda id: (-points[id], id))
`,
    ca: [
      ['fuse([["a", "x", "b"], ["y", "b", "z"]])', ['good in both beats best in one', 'khá ở cả hai thắng nhất ở một'], { mong: "['b', 'a', 'y', 'x', 'z']" }],
      ['fuse([["a", "b"], ["b", "a"]])', ['a tie', 'bằng điểm'], { mong: "['a', 'b']" }],
      ['fuse([["a", "b"], ["c", "b"]], [3, 1])', ['the first list counts three times', 'danh sách đầu tính gấp ba'], { mong: "['b', 'a', 'c']" }],
      ['fuse([["a"], ["z"]], [1, 0])', ['weight 0', 'trọng số 0'], { mong: "['a']" }],
      ['fuse([["a", "b", "c"], ["c"]], k=0)', ['k = 0: the top is steep', 'k = 0: hạng đầu rất nặng'], { mong: "['c', 'a', 'b']" }],
      ['fuse([])', ['no lists', 'không có danh sách'], { mong: '[]' }],
    ], an: 2,
    goiY: [['`enumerate(found, start=1)` gives the places.', '`enumerate(found, start=1)` cho luôn thứ hạng.'], ['Sort by the pair `(-points, id)`: the minus sign turns the points round, the ids stay in order.', 'Xếp theo cặp `(-điểm, mã)`: dấu trừ đảo chiều điểm, còn mã vẫn theo thứ tự thường.']],
    loi: [['`enumerate(found)` without `start=1`: hardly visible with k = 60, and a division by zero with k = 0.', '`enumerate(found)` thiếu `start=1`: với k = 60 gần như không thấy, còn với k = 0 thì chia cho không.'], ['Adding the scores of the two searches instead: one lies near 0.85, the other near 0.03, and only the first one decides.', 'Cộng thẳng điểm của hai cách tìm: một bên quanh 0,85, một bên quanh 0,03, và chỉ bên đầu quyết định.']],
    gt: ['Only the places count, therefore any two searches can be joined, whatever their scores mean. A weight is a promise that one list is better; make it only after you have measured.', 'Chỉ có thứ hạng được tính, nên ghép được hai cách tìm bất kỳ, dù điểm của chúng nghĩa là gì. Trọng số là lời hứa rằng một danh sách tốt hơn; chỉ đặt nó sau khi đã đo.'],
    sai: [['đếm từ 0', `def fuse(lists, weights=None, k=60):
    points = {}
    for found, w in zip(lists, weights or [1] * len(lists)):
        for place, id in enumerate(found):
            if w:
                points[id] = points.get(id, 0) + w / (k + place)
    return sorted(points, key=lambda i: (-points[i], i))
`], ['bỏ qua trọng số', `def fuse(lists, weights=None, k=60):
    points = {}
    for found in lists:
        for place, id in enumerate(found, 1):
            points[id] = points.get(id, 0) + 1 / (k + place)
    return sorted(points, key=lambda i: (-points[i], i))
`]],
    dung: [['comprehension', `def fuse(lists, weights=None, k=60):
    weights = weights or [1 for _ in lists]
    ids = {i for l, w in zip(lists, weights) if w for i in l}
    def points(i):
        return sum(w / (k + l.index(i) + 1) for l, w in zip(lists, weights) if i in l)
    return sorted(ids, key=lambda i: (-points(i), i))
`]],
  }),
]);
