import { ham, modun } from './_rag.mjs';

export default modun('rag-0-4-thuoc-do', '0.4 Hits for each kind of question', [
  ham({
    ten: ['One number hides three', 'Một con số giấu ba con số'], kho: 'MEDIUM', phut: 15, kn: ['hit@k', 'grouping'],
    mo: ['“hit@5 is 75%” says nothing about the people who type without accents. Write `by_kind(results, k)`. Each result is a tuple `(kind, place)`: `place` is the place of the right passage, beginning with 1, or `None` if it was not found.', '“hit@5 là 75%” không nói gì về những người gõ không dấu. Viết `by_kind(results, k)`. Mỗi kết quả là một tuple `(kind, place)`: `place` là hạng của đoạn đúng, tính từ 1, hoặc `None` nếu không tìm thấy.'],
    yeu: [['Give a dict: kind → `"3 of 4"`, in the order in which the kinds first appear.', 'Trả về dict: loại câu → `"3 of 4"`, theo thứ tự mỗi loại xuất hiện lần đầu.'], ['A hit: the place is at most `k`.', 'Trúng: hạng không quá `k`.'], ['A kind without a hit must appear, too.', 'Loại không trúng câu nào cũng phải có mặt.']],
    dau: `def by_kind(results, k):
    pass
`,
    giai: `def by_kind(results, k):
    hits, total = {}, {}
    for kind, place in results:
        total[kind] = total.get(kind, 0) + 1
        # True counts as 1, False as 0
        hits[kind] = hits.get(kind, 0) + (place is not None and place <= k)
    return {kind: f"{hits[kind]} of {total[kind]}" for kind in total}
`,
    ca: [
      ['by_kind([("normal", 1), ("normal", 7), ("typed badly", None), ("normal", 5)], 5)', ['two kinds', 'hai loại'], { mong: "{'normal': '2 of 3', 'typed badly': '0 of 1'}" }],
      ['by_kind([("date", 2), ("date", 1)], 1)', ['k = 1: only first places', 'k = 1: chỉ tính hạng nhất'], { mong: "{'date': '1 of 2'}" }],
      ['list(by_kind([("b", 1), ("a", 1), ("b", None)], 5))', ['order of the first appearance', 'theo lần xuất hiện đầu'], { mong: "['b', 'a']" }],
      ['by_kind([], 5)', ['no results', 'không có kết quả'], { mong: '{}' }],
      ['by_kind([("x", None)] * 3 + [("y", 3)], 3)', ['a place equal to k is a hit', 'hạng đúng bằng k là trúng']],
    ], an: 2,
    goiY: [['Two counters for each kind: how many questions, how many hits.', 'Mỗi loại cần hai bộ đếm: bao nhiêu câu, bao nhiêu câu trúng.'], ['Check `None` before you compare: `None <= 5` is a TypeError.', 'Kiểm `None` trước khi so: `None <= 5` là TypeError.']],
    loi: [['Writing `if place and place < k`: place 5 no longer counts for hit@5.', 'Viết `if place and place < k`: hạng 5 không còn được tính cho hit@5.'], ['Creating the entry only at the first hit: a kind that always fails disappears from the report, and it is the one you wanted to see.', 'Chỉ tạo mục khi có câu trúng đầu tiên: loại lúc nào cũng hỏng thì biến mất khỏi báo cáo, mà đó chính là loại bạn cần thấy.']],
    gt: ['Normal questions 25 of 28, badly typed ones 1 of 16: together that is 26 of 44 and looks like a mediocre search. Only the table shows a good search and one hole.', 'Câu thường 25 trên 28, câu gõ ẩu 1 trên 16: gộp lại là 26 trên 44, trông như một khâu tìm tầm tầm. Chỉ có bảng này mới cho thấy đó là một khâu tìm tốt và một lỗ hổng.'],
    sai: [['nhỏ hơn k', `def by_kind(results, k):
    out = {}
    for kind, place in results:
        h, n = out.get(kind, (0, 0))
        out[kind] = h + bool(place and place < k), n + 1
    return {x: f"{h} of {n}" for x, (h, n) in out.items()}
`], ['loại không trúng biến mất', `from collections import Counter


def by_kind(results, k):
    total = Counter(kind for kind, _ in results)
    hits = Counter(kind for kind, p in results if p and p <= k)
    return {kind: f"{hits[kind]} of {total[kind]}" for kind in hits}
`]],
    dung: [['Counter', `from collections import Counter


def by_kind(results, k):
    total = Counter(kind for kind, _ in results)
    hits = Counter(kind for kind, p in results if p and p <= k)
    return {kind: f"{hits[kind]} of {n}" for kind, n in total.items()}
`]],
  }),
]);
