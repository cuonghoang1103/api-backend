import { ham, modun } from './_rag.mjs';

export default modun('rag-6-4-ket-hop-luong', '6.4 When the judge is ill', [
  ham({
    ten: ['Three outcomes of a judge', 'Ba kết cục của giám khảo'], kho: 'MEDIUM', phut: 15, kn: ['fallback', 'exceptions'],
    mo: ['Write `select(question, rows, judge, k=5)`. `judge(question, rows)` gives the numbers of the useful rows, beginning with 1. Return a tuple `(chosen rows, note)`.', 'Viết `select(question, rows, judge, k=5)`. `judge(question, rows)` trả về số thứ tự các dòng có ích, tính từ 1. Trả về một tuple `(các dòng được chọn, ghi chú)`.'],
    yeu: [['The judge answers: these rows in his order, at most `k`, note `"judged"`. An empty list from him means: nothing helps, result `[]`.', 'Giám khảo trả lời: lấy các dòng đó theo thứ tự của nó, nhiều nhất `k`, ghi chú `"judged"`. Nó trả danh sách rỗng nghĩa là không dòng nào giúp được, kết quả `[]`.'], ['The judge fails with any `Exception`: the first `k` rows, note `"search order: "` plus the name of the error, for example `search order: TimeoutError`.', 'Giám khảo hỏng với bất kỳ `Exception` nào: lấy `k` dòng đầu, ghi chú `"search order: "` cộng tên lỗi, ví dụ `search order: TimeoutError`.'], ['A number that is no row (0, or more than there are) counts as a failure, too: `search order: IndexError`.', 'Số không ứng với dòng nào (0, hoặc lớn hơn số dòng) cũng tính là hỏng: `search order: IndexError`.'], ['No rows: do not ask him at all, result `([], "nothing found")`.', 'Không có dòng nào: không hỏi nó, kết quả `([], "nothing found")`.']],
    dau: `def select(question, rows, judge, k=5):
    return [rows[n - 1] for n in judge(question, rows)][:k], "judged"
`,
    giai: `def select(question, rows, judge, k=5):
    if not rows:
        return [], "nothing found"
    try:
        numbers = judge(question, rows)
        if any(not 1 <= n <= len(rows) for n in numbers):
            raise IndexError("no such row")      # rows[0 - 1] would be the last one
        chosen = [rows[n - 1] for n in numbers]
    except Exception as e:
        # better a rough order than no answer, but somebody must see it
        return rows[:k], f"search order: {type(e).__name__}"
    return chosen[:k], "judged"
`,
    ca: [
      ['select("?", ["a", "b", "c"], lambda q, r: [3, 1])', ['the order of the judge', 'theo thứ tự của giám khảo'], { mong: "(['c', 'a'], 'judged')" }],
      ['select("?", ["a", "b"], lambda q, r: [])', ['he says: nothing helps', 'nó nói: không dòng nào'], { mong: "([], 'judged')" }],
      ['select("?", list("abcdefg"), slow)', ['he does not answer', 'nó không trả lời'], { truoc: 'def slow(q, r):\n    raise TimeoutError', mong: "(['a', 'b', 'c', 'd', 'e'], 'search order: TimeoutError')" }],
      ['select("?", ["a"], lambda q, r: [7])', ['a row that does not exist', 'dòng không có thật'], { mong: "(['a'], 'search order: IndexError')" }],
      ['select("?", [], broken)', ['nobody is asked', 'không hỏi ai'], { truoc: 'def broken(q, r):\n    raise AssertionError("must not be called")', mong: "([], 'nothing found')" }],
      ['select("?", list("abc"), lambda q, r: [1, 2, 3], k=2)', ['at most k', 'nhiều nhất k'], { mong: "(['a', 'b'], 'judged')" }],
      ['select("?", ["a", "b"], lambda q, r: [0])', ['number 0 is no row', 'số 0 không phải dòng nào'], { mong: "(['a', 'b'], 'search order: IndexError')" }],
    ], an: 3,
    goiY: [['An empty list from the judge and an error are two different things. Only the error leads back to the order of the search.', 'Danh sách rỗng từ giám khảo và lỗi là hai chuyện khác nhau. Chỉ khi lỗi mới quay về thứ tự của khâu tìm.'], ['`type(e).__name__` is the name of the error class.', '`type(e).__name__` là tên lớp lỗi.']],
    loi: [['`if not chosen: return rows[:k]`: the judge has said that nothing helps, and the model gets five useless passages all the same.', '`if not chosen: return rows[:k]`: giám khảo đã nói không đoạn nào giúp được, vậy mà mô hình vẫn nhận năm đoạn vô ích.'], ['Swallowing the error without a note: the judge has been dead for three weeks, and nobody knows.', 'Nuốt lỗi mà không ghi chú: giám khảo chết ba tuần rồi mà không ai biết.']],
    gt: ['The judge is an improvement, not a condition. If he fails, the assistant becomes a little worse, not silent, and the note makes sure that somebody repairs him.', 'Giám khảo là phần làm tốt thêm, không phải điều kiện để chạy. Nó hỏng thì trợ lý kém đi một chút chứ không câm, và ghi chú bảo đảm sẽ có người sửa.'],
    sai: [['số 0 thành dòng cuối', `def select(question, rows, judge, k=5):
    if not rows:
        return [], "nothing found"
    try:
        chosen = [rows[n - 1] for n in judge(question, rows)]
    except Exception as e:
        return rows[:k], f"search order: {type(e).__name__}"
    return chosen[:k], "judged"
`], ['rỗng cũng quay về', `def select(question, rows, judge, k=5):
    if not rows:
        return [], "nothing found"
    try:
        chosen = [rows[n - 1] for n in judge(question, rows)]
    except Exception as e:
        return rows[:k], f"search order: {type(e).__name__}"
    return (chosen or rows)[:k], "judged"
`], ['hỏi cả khi trống', `def select(question, rows, judge, k=5):
    try:
        chosen = [rows[n - 1] for n in judge(question, rows)]
    except Exception as e:
        return rows[:k], f"search order: {type(e).__name__}"
    return chosen[:k], "judged" if rows else "nothing found"
`], ['chỉ bắt TimeoutError', `def select(question, rows, judge, k=5):
    if not rows:
        return [], "nothing found"
    try:
        return [rows[n - 1] for n in judge(question, rows)][:k], "judged"
    except TimeoutError:
        return rows[:k], "search order: TimeoutError"
`]],
    dung: [['else của try', `def select(question, rows, judge, k=5):
    if len(rows) == 0:
        return [], "nothing found"
    by_number = dict(enumerate(rows, 1))
    try:
        numbers = list(judge(question, rows))
        if not set(numbers) <= set(by_number):
            raise IndexError
        chosen = [by_number[n] for n in numbers]
    except Exception as error:
        result, note = rows, "search order: " + error.__class__.__name__
    else:
        result, note = chosen, "judged"
    return result[:k], note
`]],
  }),
]);
