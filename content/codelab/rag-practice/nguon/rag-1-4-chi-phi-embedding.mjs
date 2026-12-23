import { ham, modun } from './_rag.mjs';

export default modun('rag-1-4-chi-phi-embedding', '1.4 Do not pay twice', [
  ham({
    ten: ['Only what is new', 'Chỉ tính cái mới'], kho: 'MEDIUM', phut: 18, kn: ['cache key', 'batches'],
    mo: ['`cache` is a dict whose keys are `(model, text)`. Write `plan(texts, model, cache, at_once)`: which texts have to be sent to the model, in batches of at most `at_once`.', '`cache` là một dict có khoá là `(model, text)`. Viết `plan(texts, model, cache, at_once)`: những đoạn chữ nào phải gửi cho mô hình, chia thành từng lô nhiều nhất `at_once` đoạn.'],
    yeu: [['Every text at most once, in the order of the first appearance.', 'Mỗi đoạn nhiều nhất một lần, theo thứ tự xuất hiện đầu tiên.'], ['What this model has calculated already is not sent.', 'Đoạn mà chính mô hình này đã tính rồi thì không gửi.'], ['Nothing to do: `[]`. The cache is not changed.', 'Không còn gì để làm: `[]`. Không được sửa cache.']],
    dau: `def plan(texts, model, cache, at_once):
    return [texts]
`,
    giai: `def plan(texts, model, cache, at_once):
    # dict.fromkeys: every text once, the order stays
    new = [t for t in dict.fromkeys(texts) if (model, t) not in cache]
    return [new[i:i + at_once] for i in range(0, len(new), at_once)]
`,
    ca: [
      ['plan(["a", "b", "a", "c"], "small", {}, 2)', ['doubles, and batches of 2', 'có đoạn trùng, lô 2'], { mong: "[['a', 'b'], ['c']]" }],
      ['plan(["a", "b"], "small", {("small", "a"): [1.0]}, 10)', ['one is known', 'một đoạn đã có'], { mong: "[['b']]" }],
      ['plan(["a", "b"], "large", {("small", "a"): [1.0]}, 10)', ['known, but from another model', 'đã có, nhưng của mô hình khác'], { mong: "[['a', 'b']]" }],
      ['plan(["a"], "small", {("small", "a"): [1.0]}, 10)', ['nothing to do', 'không còn gì'], { mong: '[]' }],
      ['(plan(["x", "y"], "m", CACHE, 1), CACHE)', ['the cache stays as it is', 'cache giữ nguyên'], { truoc: 'CACHE = {}', mong: "([['x'], ['y']], {})" }],
      ['plan(list("abcdefg"), "m", {("m", "c"): 0}, 3)', ['six in two batches', 'sáu đoạn chia hai lô']],
    ], an: 2,
    goiY: [['First throw out doubles, then what the cache knows, then cut.', 'Bỏ đoạn trùng trước, rồi bỏ đoạn cache đã có, rồi mới chia lô.'], ['`range(0, len(new), at_once)` gives the beginning of each batch.', '`range(0, len(new), at_once)` cho vị trí đầu của từng lô.']],
    loi: [['Asking for `t in cache` without the model: after a change of model the report says “nothing to do”, and old vectors stay among the new ones.', 'Hỏi `t in cache` mà quên mô hình: đổi mô hình xong báo “không còn gì để làm”, và vector cũ nằm lẫn với vector mới.'], ['`set(texts)`: no doubles, but the order is lost and changes from run to run.', '`set(texts)`: hết trùng, nhưng mất thứ tự, và mỗi lần chạy một khác.']],
    gt: ['The key must contain everything on which the vector depends. Here it is the model and the text; in the course also the prefix and the form NFC.', 'Khoá phải chứa mọi thứ mà vector phụ thuộc vào. Ở đây là mô hình và đoạn chữ; trong khoá còn có tiền tố và dạng NFC.'],
    sai: [['quên mô hình', `def plan(texts, model, cache, at_once):
    known = {t for _, t in cache}
    new = [t for t in dict.fromkeys(texts) if t not in known]
    return [new[i:i + at_once] for i in range(0, len(new), at_once)]
`], ['không bỏ trùng', `def plan(texts, model, cache, at_once):
    new = [t for t in texts if (model, t) not in cache]
    return [new[i:i + at_once] for i in range(0, len(new), at_once)]
`], ['luôn có một lô rỗng', `def plan(texts, model, cache, at_once):
    out = [[]]
    for t in dict.fromkeys(texts):
        if (model, t) not in cache:
            if len(out[-1]) == at_once:
                out.append([])
            out[-1].append(t)
    return out
`]],
    dung: [['batched', `from itertools import batched


def plan(texts, model, cache, at_once):
    seen, new = set(), []
    for t in texts:
        if t not in seen and (model, t) not in cache:
            seen.add(t)
            new.append(t)
    return [list(b) for b in batched(new, at_once)]
`]],
  }),
]);
