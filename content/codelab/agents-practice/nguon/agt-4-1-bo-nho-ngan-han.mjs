import { ham, modun } from './_agents.mjs';

export default modun('agt-4-1-bo-nho-ngan-han', '4.1 Tidying the desk', [
  ham({
    ten: ['Take it away, leave a note', 'Lấy đi thì để lại mảnh giấy'], kho: 'MEDIUM', phut: 20, kn: ['list', 'greedy'],
    mo: ['The desk is too full. Old results of tools go first, but in their place a note stays, so that the model knows that something has been there. Write `shorten(results, limit)`. `results` are texts, the oldest first.', 'Bàn đầy quá. Kết quả tool cũ được dọn trước, nhưng chỗ đó phải để lại mảnh giấy, để mô hình biết từng có thứ gì ở đó. Viết `shorten(results, limit)`. `results` là các đoạn chữ, cũ nhất đứng trước.'],
    yeu: [['As long as all texts together have more than `limit` characters, replace the oldest one that is still whole by `(removed: 120 characters)`, with its own length.', 'Chừng nào tổng số ký tự còn hơn `limit`, thay đoạn cũ nhất còn nguyên bằng `(removed: 120 characters)`, với đúng độ dài của nó.'], ['Skip a text if the note would not be shorter than the text itself.', 'Bỏ qua đoạn nào mà mảnh giấy không ngắn hơn chính nó.'], ['The newest text always stays whole, even if it does not fit then. Return a new list; `results` stays unchanged.', 'Đoạn mới nhất luôn được giữ nguyên, kể cả khi vẫn chưa vừa. Trả về danh sách mới; `results` không bị đổi.']],
    dau: `def shorten(results, limit):
    pass
`,
    giai: `def shorten(results, limit):
    desk = list(results)
    for i, text in enumerate(desk[:-1]):
        if sum(map(len, desk)) <= limit:
            break
        note = f"(removed: {len(text)} characters)"
        if len(note) < len(text):
            desk[i] = note
    return desk
`,
    ca: [
      ['shorten(["a" * 50, "b" * 50, "c" * 50], 150)', ['it fits: nothing changes', 'vừa rồi: không đổi gì'], { mong: `['${'a'.repeat(50)}', '${'b'.repeat(50)}', '${'c'.repeat(50)}']` }],
      ['shorten(["a" * 50, "b" * 50, "c" * 50], 130)', ['only the oldest goes', 'chỉ đoạn cũ nhất bị dọn'], { mong: `['(removed: 50 characters)', '${'b'.repeat(50)}', '${'c'.repeat(50)}']` }],
      ['shorten(["a" * 50, "b" * 50, "c" * 50], 120)', ['the notes count, too', 'mảnh giấy cũng tính vào tổng'], { mong: `['(removed: 50 characters)', '(removed: 50 characters)', '${'c'.repeat(50)}']` }],
      ['shorten(["a" * 50, "b" * 50, "c" * 50], 10)', ['the newest stays, although it is too much', 'đoạn mới nhất ở lại dù vẫn quá đầy'], { mong: `['(removed: 50 characters)', '(removed: 50 characters)', '${'c'.repeat(50)}']` }],
      ['shorten(["kurz", "b" * 60, "c" * 20], 60)', ['a note would be longer than the text', 'mảnh giấy còn dài hơn đoạn chữ'], { mong: `['kurz', '(removed: 60 characters)', '${'c'.repeat(20)}']` }],
      ['shorten([], 5)', ['an empty desk', 'bàn trống'], { mong: '[]' }],
      ['(lambda r: (shorten(r, 1), r)[1] == ["x" * 40, "y"])(["x" * 40, "y"])', ['the given list stays as it was', 'danh sách đưa vào không bị đổi'], { mong: 'True' }],
      ['shorten(["a" * 24, "b" * 24], 30)', ['a note of exactly the same length brings nothing', 'mảnh giấy dài đúng bằng thì chẳng được gì'], { mong: `['${'a'.repeat(24)}', '${'b'.repeat(24)}']` }],
    ], an: 2,
    goiY: [['Go from the front to the last but one, and measure anew before each step.', 'Đi từ đầu tới đoạn áp chót, trước mỗi bước đo lại từ đầu.'], ['Work on `list(results)`.', 'Làm trên bản chép `list(results)`.']],
    loi: [['Deleting instead of replacing: the pairs of call and result are torn, and the model does not know that something is missing (Lessons 1.2 and 4.1).', 'Xoá hẳn thay vì thay thế: cặp lời gọi và kết quả bị rách, và mô hình không biết là đang thiếu (Bài 1.2 và 4.1).'], ['Removing everything old at once: what still fits should stay.', 'Dọn hết đồ cũ một lượt: thứ nào còn vừa thì nên để lại.']],
    gt: ['With a prompt cache do this rarely and then thoroughly, because each change writes everything behind it again (Lesson 9.2).', 'Nếu dùng bộ đệm lời hỏi thì hãy làm thưa thôi và mỗi lần làm cho kỹ, vì mỗi chỗ đổi khiến mọi thứ phía sau phải ghi lại (Bài 9.2).'],
    sai: [['dọn hết', `def shorten(results, limit):
    if sum(map(len, results)) <= limit:
        return list(results)
    return [f"(removed: {len(t)} characters)" if len(t) > 24 else t for t in results[:-1]] + results[-1:]
`], ['dọn cả đoạn mới nhất', `def shorten(results, limit):
    desk = list(results)
    for i, t in enumerate(desk):
        if sum(map(len, desk)) <= limit:
            break
        note = f"(removed: {len(t)} characters)"
        if len(note) < len(t):
            desk[i] = note
    return desk
`], ['sửa thẳng danh sách đưa vào', `def shorten(results, limit):
    for i, t in enumerate(results[:-1]):
        if sum(map(len, results)) <= limit:
            break
        note = f"(removed: {len(t)} characters)"
        if len(note) < len(t):
            results[i] = note
    return results
`], ['mảnh giấy dài hơn cũng thay', `def shorten(results, limit):
    desk = list(results)
    for i, t in enumerate(desk[:-1]):
        if sum(map(len, desk)) <= limit:
            break
        desk[i] = f"(removed: {len(t)} characters)"
    return desk
`], ['quên mảnh giấy cũng có độ dài', `def shorten(results, limit):
    desk, total = list(results), sum(map(len, results))
    for i, t in enumerate(desk[:-1]):
        if total <= limit:
            break
        note = f"(removed: {len(t)} characters)"
        if len(note) < len(t):
            desk[i] = note
            total -= len(t)
    return desk
`]],
    dung: [['tính tổng còn lại', `def shorten(results, limit):
    total = sum(len(t) for t in results)
    out = []
    for i, t in enumerate(results):
        note = "(removed: " + str(len(t)) + " characters)"
        if total > limit and i < len(results) - 1 and len(note) < len(t):
            total -= len(t) - len(note)
            out.append(note)
        else:
            out.append(t)
    return out
`]],
  }),
]);
