import { ham, modun } from './_rag.mjs';

export default modun('rag-2-2-fixed-size', '2.2 Cut without cutting sentences', [
  ham({
    ten: ['Whole sentences only', 'Chỉ lấy cả câu'], kho: 'MEDIUM', phut: 20, kn: ['chunking', 'overlap'],
    mo: ['The cutter of the lesson counts pieces of words and cuts through the middle of a rule. Write `pack(sentences, limit)`: join whole sentences to chunks of at most `limit` words. Each chunk except the first begins with the **last sentence of the chunk before**.', 'Con dao trong bài đếm mảnh chữ và cắt ngang giữa một quy định. Viết `pack(sentences, limit)`: ghép các câu nguyên vẹn thành đoạn nhiều nhất `limit` từ. Mỗi đoạn, trừ đoạn đầu, mở đầu bằng **câu cuối của đoạn trước**.'],
    yeu: [['Words are what `split()` gives; the sentences of a chunk are joined with one space.', 'Từ là những gì `split()` trả về; các câu trong đoạn nối bằng một dấu cách.'], ['If the repeated sentence and the next one together are too long, the chunk begins without repetition.', 'Nếu câu lặp lại cộng với câu kế tiếp đã quá dài thì đoạn mới bắt đầu mà không lặp.'], ['A single sentence that is too long becomes a chunk of its own.', 'Một câu đơn lẻ quá dài thì thành một đoạn riêng.']],
    dau: `def pack(sentences, limit):
    return sentences
`,
    giai: `def words(sentences):
    return sum(len(s.split()) for s in sentences)


def pack(sentences, limit):
    chunks, now = [], []
    for s in sentences:
        if now and words([*now, s]) > limit:
            chunks.append(now)
            # the last sentence comes along, if there is room for it
            now = [now[-1]] if words([now[-1], s]) <= limit else []
        now.append(s)
    if now:
        chunks.append(now)
    return [" ".join(c) for c in chunks]
`,
    ca: [
      ['pack(["a b.", "c d.", "e f."], 4)', ['the middle sentence twice', 'câu giữa có mặt hai lần'], { mong: "['a b. c d.', 'c d. e f.']" }],
      ['pack(["a b c.", "d e f.", "g."], 4)', ['repetition only where there is room', 'chỉ lặp khi còn chỗ'], { mong: "['a b c.', 'd e f. g.']" }],
      ['pack(["one two three four five six.", "x."], 3)', ['a sentence that is too long', 'một câu quá dài'], { mong: "['one two three four five six.', 'x.']" }],
      ['pack([], 10)', ['nothing', 'không có gì'], { mong: '[]' }],
      ['pack(["Nghỉ cưới 5 ngày.", "Báo trước 3 ngày.", "Nộp giấy đăng ký.", "Lương vẫn trả đủ."], 8)', ['four rules', 'bốn câu quy định']],
      ['pack(["a.", "b.", "c.", "d.", "e."], 3)', ['three in each', 'mỗi đoạn ba câu'], { mong: "['a. b. c.', 'c. d. e.']" }],
    ], an: 2,
    goiY: [['Keep a list `now` of the sentences in the current chunk. Decide **before** you add.', 'Giữ một danh sách `now` các câu của đoạn đang ghép. Quyết định **trước khi** thêm.'], ['When a chunk is full, the new one begins with `now[-1]`, but only if this one and the new sentence fit together.', 'Khi một đoạn đầy, đoạn mới bắt đầu bằng `now[-1]`, nhưng chỉ khi câu đó và câu mới cùng vừa.']],
    loi: [['Checking the limit after adding: every chunk is one sentence too long, and the model silently cuts it off.', 'Kiểm giới hạn sau khi đã thêm: đoạn nào cũng dư một câu, và mô hình lặng lẽ cắt bỏ phần dư.'], ['Forgetting the last chunk after the loop: the end of the document is missing.', 'Quên đoạn cuối sau vòng lặp: mất phần cuối tài liệu.']],
    gt: ['Whole sentences cost a little space and save the sense: no rule is torn apart. The overlap carries a “this” or “in this case” over the border together with the sentence it refers to.', 'Lấy cả câu thì tốn thêm chút chỗ mà giữ được nghĩa: không quy định nào bị xé đôi. Phần lặp lại mang chữ “việc này”, “trong trường hợp đó” qua ranh giới cùng với câu mà nó nói tới.'],
    sai: [['kiểm sau khi thêm', `def pack(sentences, limit):
    chunks, now = [], []
    for s in sentences:
        now.append(s)
        if sum(len(x.split()) for x in now) > limit:
            chunks.append(now)
            now = [s]
    if now:
        chunks.append(now)
    return [" ".join(c) for c in chunks]
`], ['không lặp câu', `def pack(sentences, limit):
    chunks, now = [], []
    for s in sentences:
        if now and sum(len(x.split()) for x in [*now, s]) > limit:
            chunks.append(now)
            now = []
        now.append(s)
    return [" ".join(c) for c in [*chunks, now] if c]
`], ['lặp cả khi hết chỗ', `def pack(sentences, limit):
    chunks, now = [], []
    for s in sentences:
        if now and sum(len(x.split()) for x in [*now, s]) > limit:
            chunks.append(now)
            now = [now[-1]]
        now.append(s)
    return [" ".join(c) for c in [*chunks, now] if c]
`]],
    dung: [['nối chuỗi', `def pack(sentences, limit):
    size = lambda t: len(t.split())
    out, now, last = [], "", ""
    for s in sentences:
        if now and size(now) + size(s) > limit:
            out.append(now)
            now = last if size(last) + size(s) <= limit else ""
        now = (now + " " + s).strip()
        last = s
    return out + [now] if now else out
`]],
  }),
]);
