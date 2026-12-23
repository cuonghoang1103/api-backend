/** 3.4 — iterator, generator, dây chuyền lười. */
import { ham, doan, modun } from './_py.mjs';

const D1 = doan({
  ten: ['The bookmark moves, and it never goes back', 'Thẻ đánh dấu chỉ đi tới, không lùi lại'], kho: 'EASY', phut: 7,
  mo: ['All lines share the same generator `g` and the same iterator `it`.', 'Mọi dòng dùng chung một generator `g` và một iterator `it`.'],
  chuanBi: 'def count():\n    yield 1\n    yield 2\n    yield 3\n\n\ng = count()\nit = iter(["a", "b"])\nsquares = (n * n for n in (1, 2, 3))\n',
  cau: [
    ['next(g)', ['Runs as far as the first `yield`.', 'Chạy tới `yield` đầu tiên.']],
    ['list(g)', ['Only the rest: the 1 is gone.', 'Chỉ còn phần sau: số 1 đã đi rồi.']],
    ['list(g)', ['Used up, and no error is reported.', 'Đã cạn, và không có lỗi nào được báo.']],
    ['next(g)', ['`next` without a default says it loudly.', '`next` không có mặc định thì báo to.']],
    ['"a" in it, "a" in it', ['The first search uses up "a"; the second one looks at the rest only.', 'Lần tìm đầu đã dùng mất "a"; lần sau chỉ xem phần còn lại.']],
    ['sum(squares), sum(squares)', ['A generator has one pass.', 'Generator chỉ đi được một lượt.']],
    ['list(count())', ['A new call gives a new generator.', 'Gọi hàm lần nữa thì có generator mới.']],
  ],
  goiY: [['Keep a finger on the position of each generator.', 'Đặt ngón tay theo dõi vị trí của từng generator.'], ['`in` also asks for one element after the other.', '`in` cũng hỏi lần lượt từng phần tử.']],
  loi: [['Expecting that `list(g)` starts again at 1.', 'Tưởng `list(g)` bắt đầu lại từ 1.'], ['Believing that an exhausted generator raises an error in `list` or `sum`.', 'Tưởng generator đã cạn sẽ báo lỗi trong `list` hay `sum`.']],
  kn: ['next', 'StopIteration', 'generator'],
});

const D2 = ham({
  ten: ['Whole lines from an answer that arrives in pieces', 'Ghép dòng trọn vẹn từ câu trả lời tới từng mẩu'], kho: 'MEDIUM', phut: 18,
  mo: ['An AI service sends its answer in small pieces that end anywhere, even in the middle of a word. Your program must work with complete lines, as early as possible.', 'Dịch vụ AI gửi câu trả lời thành từng mẩu nhỏ, đứt ở bất cứ đâu, kể cả giữa một từ. Chương trình của bạn phải làm việc với từng dòng trọn vẹn, càng sớm càng tốt.'],
  yeu: [['`lines(pieces)` is a generator. It delivers a line, without the line end `\\n`, as soon as it is complete.', '`lines(pieces)` là generator. Dòng nào trọn vẹn thì giao ra ngay, không kèm ký tự xuống dòng `\\n`.'], ['What is left at the end without a line end is the last line; an empty rest is not delivered.', 'Phần còn lại ở cuối, không có xuống dòng, là dòng cuối; phần còn lại rỗng thì không giao.'], ['Empty lines in the middle are lines, too.', 'Dòng trống ở giữa cũng là một dòng.'], ['Do not wait for all pieces: the source may be endless.', 'Đừng đợi hết mọi mẩu: nguồn có thể không bao giờ hết.']],
  dau: `def lines(pieces):
    return "".join(pieces).split("\\n")
`,
  giai: `def lines(pieces):
    rest = ""
    for piece in pieces:
        rest += piece
        # one piece may finish several lines
        while "\\n" in rest:
            line, rest = rest.split("\\n", 1)
            yield line
    if rest:
        yield rest
`,
  ca: [['list(lines(["Hel", "lo\\nWor", "ld"]))', null, { mong: "['Hello', 'World']" }], ['list(lines(["a\\nb\\nc\\n"]))', ['several lines in one piece', 'nhiều dòng trong một mẩu'], { mong: "['a', 'b', 'c']" }], ['list(lines(["a\\n", "\\n", "b"]))', ['an empty line', 'một dòng trống'], { mong: "['a', '', 'b']" }], ['(next(g), next(g), asked)', ['both lines of the first piece come before the next piece is read', 'hai dòng của mẩu đầu tới trước khi đọc mẩu tiếp theo'], { truoc: 'asked = []\ndef source():\n    for p in ("one\\ntwo\\n", "three\\n"):\n        asked.append(p)\n        yield p\ng = lines(source())' }], ['[next(g) for _ in range(3)]', ['an endless source', 'nguồn vô tận'], { truoc: 'def forever():\n    while True:\n        yield "tick\\nto"\n        yield "ck\\n"\ng = lines(forever())' }], ['[list(lines([])), list(lines(["", ""])), list(lines(["x\\n"]))]', ['nothing, and no empty last line', 'không có gì, và không thêm dòng rỗng ở cuối']]],
  an: 2,
  goiY: [['Keep the unfinished rest in a variable and add each piece to it.', 'Giữ phần còn dang dở trong một biến rồi nối từng mẩu vào.'], ['`text.split("\\n", 1)` cuts at the first line end only.', '`text.split("\\n", 1)` chỉ cắt ở chỗ xuống dòng đầu tiên.']],
  loi: [['`if` instead of `while`: two line ends in one piece deliver only one line.', '`if` thay vì `while`: một mẩu có hai chỗ xuống dòng mà chỉ giao một dòng.'], ['Forgetting the rest after the loop.', 'Quên phần còn lại sau vòng lặp.']],
  gt: ['This is how every program reads streaming answers. The generator keeps `rest` between two `yield`; the caller can use a normal `for` and sees complete lines only.', 'Mọi chương trình đọc câu trả lời dạng dòng chảy đều làm thế này. Generator giữ `rest` giữa hai lần `yield`; nơi gọi chỉ cần vòng `for` bình thường và luôn thấy dòng trọn vẹn.'],
  kn: ['yield', 'streaming', 'state between yields'],
  sai: [['đợi hết', `def lines(pieces):\n    text = "".join(pieces)\n    out = text.split("\\n")\n    if out[-1] == "":\n        out.pop()\n    yield from out\n`], ['if thay while', `def lines(pieces):\n    rest = ""\n    for p in pieces:\n        rest += p\n        if "\\n" in rest:\n            line, rest = rest.split("\\n", 1)\n            yield line\n    if rest:\n        yield from rest.rstrip("\\n").split("\\n")\n`], ['bỏ dòng trống', `def lines(pieces):\n    rest = ""\n    for p in pieces:\n        rest += p\n        while "\\n" in rest:\n            line, rest = rest.split("\\n", 1)\n            if line:\n                yield line\n    if rest:\n        yield rest\n`], ['quên phần cuối', `def lines(pieces):\n    rest = ""\n    for p in pieces:\n        rest += p\n        while "\\n" in rest:\n            line, rest = rest.split("\\n", 1)\n            yield line\n`]],
  dung: [['tách rồi giữ phần cuối', `def lines(pieces):\n    rest = ""\n    for piece in pieces:\n        *full, rest = (rest + piece).split("\\n")\n        yield from full\n    if rest != "":\n        yield rest\n`]],
});

const D3 = ham({
  ten: ['Raise the alarm, but not at every hiccup', 'Báo động, nhưng đừng báo mỗi lần nhiễu'], kho: 'MEDIUM', phut: 18,
  mo: ['A cold truck reports its temperature every minute. One warm value means nothing (somebody opened the door), several in a row mean trouble.', 'Xe lạnh báo nhiệt độ mỗi phút. Một giá trị ấm chưa nói lên gì (có người mở cửa), vài giá trị liên tiếp mới là có chuyện.'],
  yeu: [['`alarms(readings, limit, times)` is a generator of positions, counted from 1.', '`alarms(readings, limit, times)` là generator của các vị trí, đếm từ 1.'], ['It delivers the position at which `times` values in a row have been greater than `limit`.', 'Nó giao ra vị trí mà tại đó đã có `times` giá trị liên tiếp lớn hơn `limit`.'], ['For one warm period there is only one alarm. A value at or below the limit ends the period, and a new one may begin.', 'Mỗi đợt ấm chỉ báo một lần. Một giá trị từ giới hạn trở xuống là hết đợt, và có thể bắt đầu đợt mới.'], ['Nothing is read further than necessary.', 'Không đọc xa hơn mức cần thiết.']],
  dau: `def alarms(readings, limit, times):
    for value in readings:
        if value > limit:
            yield value
`,
  giai: `def alarms(readings, limit, times):
    warm = 0
    for position, value in enumerate(readings, start=1):
        # the period ends with one good value
        warm = warm + 1 if value > limit else 0
        # == and not >=: one alarm for each period
        if warm == times:
            yield position
`,
  ca: [['list(alarms([2, 9, 9, 9, 2], 5, 3))', null, { mong: '[4]' }], ['list(alarms([9, 2, 9, 2, 9], 5, 2))', ['single warm values', 'giá trị ấm lẻ tẻ'], { mong: '[]' }], ['list(alarms([9, 9, 9, 9, 1, 9, 9], 5, 2))', ['two periods, one alarm each', 'hai đợt, mỗi đợt báo một lần'], { mong: '[2, 7]' }], ['list(alarms([5, 5, 6, 6], 5, 2))', ['exactly the limit is still fine', 'đúng bằng giới hạn vẫn ổn']], ['(next(g), seen)', ['stops reading after the alarm', 'báo xong thì thôi đọc'], { truoc: 'seen = []\ndef sensor():\n    n = 0\n    while True:\n        n += 1\n        seen.append(n)\n        yield n\ng = alarms(sensor(), 2, 2)' }], ['list(alarms([9, 1, 9], 5, 1))', ['one value is enough', 'chỉ cần một giá trị']]],
  an: 3,
  goiY: [['Count the warm values in a row; a good value sets the counter to 0.', 'Đếm số giá trị ấm liên tiếp; gặp giá trị tốt thì đưa bộ đếm về 0.'], ['When exactly is the counter equal to `times`? Once in each period.', 'Khi nào bộ đếm đúng bằng `times`? Mỗi đợt đúng một lần.']],
  loi: [['`>= times` gives an alarm every minute as long as it stays warm.', '`>= times` báo mỗi phút chừng nào còn ấm.'], ['Setting the counter to 0 after the alarm: a long period then gives several.', 'Đưa bộ đếm về 0 sau khi báo: một đợt dài sẽ báo nhiều lần.']],
  gt: ['An alarm that rings too often is switched off by people, and then nobody hears the real one. The counter is the whole memory of the generator, no matter how many years the truck drives.', 'Chuông báo kêu quá nhiều thì người ta tắt, và rồi không ai nghe thấy lần báo thật. Bộ đếm là toàn bộ trí nhớ của generator, dù xe có chạy bao nhiêu năm.'],
  kn: ['generator', 'enumerate', 'counter'],
  sai: [['>=', `def alarms(rs, limit, times):\n    w = 0\n    for i, v in enumerate(rs, 1):\n        w = w + 1 if v > limit else 0\n        if w >= times:\n            yield i\n`], ['đặt lại sau khi báo', `def alarms(rs, limit, times):\n    w = 0\n    for i, v in enumerate(rs, 1):\n        w = w + 1 if v > limit else 0\n        if w == times:\n            yield i\n            w = 0\n`], ['>= giới hạn', `def alarms(rs, limit, times):\n    w = 0\n    for i, v in enumerate(rs, 1):\n        w = w + 1 if v >= limit else 0\n        if w == times:\n            yield i\n`], ['không về 0', `def alarms(rs, limit, times):\n    w = 0\n    for i, v in enumerate(rs, 1):\n        w += v > limit\n        if v > limit and w == times:\n            yield i\n`]],
  dung: [['groupby', `from itertools import groupby\n\n\ndef alarms(readings, limit, times):\n    marked = enumerate((v > limit for v in readings), start=1)\n    for warm, group in groupby(marked, key=lambda pair: pair[1]):\n        for n, (position, _) in enumerate(group, start=1):\n            if warm and n == times:\n                yield position\n`]],
});
export default modun('py-3-4-iterator-generator', '3.4 Iterators and generators', [D1, D2, D3]);
