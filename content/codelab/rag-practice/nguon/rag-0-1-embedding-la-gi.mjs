import { ham, modun } from './_rag.mjs';

export default modun('rag-0-1-embedding-la-gi', '0.1 The nearest points', [
  ham({
    ten: ['Who stands nearest?', 'Ai đứng gần nhất?'], kho: 'EASY', phut: 12, kn: ['vector', 'distance', 'sorting'],
    mo: ['On a map of meanings each sentence is a point. Write `nearest(q, points, k)`: `points` is a dict of name and coordinates, `q` are the coordinates of the question. Give the `k` names that stand nearest, the nearest first.', 'Trên bản đồ nghĩa, mỗi câu là một điểm. Viết `nearest(q, points, k)`: `points` là dict gồm tên và toạ độ, `q` là toạ độ của câu hỏi. Trả về `k` tên đứng gần nhất, gần nhất đứng trước.'],
    yeu: [['Straight-line distance; the points may have 2 or 384 coordinates.', 'Khoảng cách theo đường thẳng; điểm có thể có 2 hay 384 toạ độ.'], ['Equally far: by name.', 'Xa bằng nhau thì xếp theo tên.'], ['Fewer than `k` points: give all of them.', 'Ít hơn `k` điểm thì trả về hết.']],
    dau: `def nearest(q, points, k):
    pass
`,
    giai: `from math import dist


def nearest(q, points, k):
    # a pair (distance, name): equal distances are then sorted by name by themselves
    order = sorted((dist(q, place), name) for name, place in points.items())
    return [name for _, name in order[:k]]
`,
    ca: [
      ['nearest((0, 0), {"wedding": (1, 0), "wages": (5, 5), "holiday": (1, 1)}, 2)', ['two of three', 'hai trong ba'], { mong: "['wedding', 'holiday']" }],
      ['nearest((0, 0), {"b": (0, 2), "a": (2, 0), "c": (0, 1)}, 3)', ['equally far: by name', 'xa bằng nhau: theo tên'], { mong: "['c', 'a', 'b']" }],
      ['nearest((1, 2, 3, 4), {"x": (1, 2, 3, 5), "y": (1, 2, 3, 4)}, 1)', ['four coordinates', 'bốn toạ độ'], { mong: "['y']" }],
      ['nearest((0, 0), {"a": (3, 3)}, 5)', ['fewer points than k', 'ít điểm hơn k']],
      ['nearest((0, 0), {"far": (-9, 0), "near": (4, 0)}, 1)', ['negative coordinates', 'toạ độ âm'], { mong: "['near']" }],
    ], an: 2,
    goiY: [['`math.dist(p, q)` works with any number of coordinates.', '`math.dist(p, q)` dùng được với bao nhiêu toạ độ cũng được.'], ['Sort pairs of distance and name, and take the names of the first `k`.', 'Xếp các cặp khoảng cách và tên, rồi lấy tên của `k` cặp đầu.']],
    loi: [['Adding the differences without squares or `abs`: a point far to the left gets a negative distance and wins.', 'Cộng các hiệu mà không bình phương hay lấy `abs`: điểm ở xa bên trái có khoảng cách âm và thắng.'], ['`sorted(points, key=...)` with only the distance: equal points stay in the order of the dict.', '`sorted(points, key=...)` chỉ theo khoảng cách: các điểm bằng nhau giữ thứ tự trong dict.']],
    gt: ['This is the whole search in one function: measure to all, sort, take the first ones. With 300 rules and 384 numbers each a computer needs less than a millisecond for it; an index is only a way to look at fewer points.', 'Cả khâu tìm nằm gọn trong một hàm: đo tới mọi điểm, xếp, lấy mấy cái đầu. Với 300 quy định, mỗi cái 384 con số, máy tính làm chưa tới một mili giây; index chỉ là cách để nhìn ít điểm hơn.'],
    sai: [['hiệu không trị tuyệt đối', `def nearest(q, points, k):
    return sorted(points, key=lambda n: (sum(a - b for a, b in zip(points[n], q)), n))[:k]
`], ['bằng nhau không theo tên', `from math import dist


def nearest(q, points, k):
    return sorted(points, key=lambda n: dist(q, points[n]))[:k]
`]],
    dung: [['bình phương, key là cặp', `def nearest(q, points, k):
    def far(name):
        return sum((a - b) ** 2 for a, b in zip(points[name], q)), name
    return sorted(points, key=far)[:k]
`]],
  }),
]);
