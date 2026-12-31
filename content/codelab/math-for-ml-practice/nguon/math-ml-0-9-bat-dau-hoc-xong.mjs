import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-0-9-bat-dau-hoc-xong',
  doc({
    ten: 'Change one number and guess again¦Đổi một số rồi đoán lại',
    mo: 'The quickest way to understand a formula is to change one number, guess the result, then run it. An ice rink tries this on its waiting time: \`wait = people × minutes / counters\`. People share the counters equally.¦Muốn hiểu một công thức, bạn cứ đổi một con số, đoán trước kết quả rồi mới chạy. Sân trượt băng thử cách này với thời gian chờ: \`wait = people × minutes / counters\`, tức số người nhân số phút phục vụ mỗi người, chia cho số quầy.',
    setup: `
def wait(people, minutes, counters):
    return people * minutes / counters

base = wait(12, 3, 2)`,
    hoi: ['base', 'wait(24, 3, 2) / base', 'wait(12, 3, 4) / base'],
    dap: ['18.0', '2.0', '0.5'],
    sai: [['Divide by the number of counters.¦Bạn phải chia cho số quầy.', 0, '36.0'],
      ['Twice as many counters means half the wait.¦Số quầy tăng gấp đôi thì thời gian chờ còn một nửa.', 2, '2.0']],
    goiY: 'Only one input changes in each call. Is it above or below the division line?¦Mỗi lời gọi chỉ đổi một số. Số đó nằm ở phần nhân hay phần chia?',
    gt: 'The base wait is 12 × 3 / 2 = 18 minutes. Doubling the people doubles it. Doubling the counters halves it. You learned how the formula moves without memorising it.¦Mức ban đầu là 12 × 3 / 2 = 18 phút. Số người gấp đôi thì phải chờ gấp đôi. Số quầy gấp đôi thì chỉ còn chờ một nửa. Bạn hiểu công thức chạy ra sao mà chưa cần học thuộc.',
    mau: 'the same habit works on a learning rate or a batch size. Change one of them, write your guess, then read the loss curve.¦thói quen này dùng được với tốc độ học hay cỡ lô. Bạn đổi một thứ, ghi lại điều mình đoán rồi mới xem đường độ lệch.',
  }),
  viet({
    ten: 'Which change made the candle better?¦Đổi gì mà nến cháy đẹp hơn?',
    mo: 'A candle maker writes every test in a notebook: the settings and how many hours the candle burned. Some days she changed two things at once, and then nobody can say which one helped. She wants a list of the clean comparisons only.¦Chị thợ làm nến ghi mỗi lần thử vào sổ: các mức pha và số giờ nến cháy. Có hôm chị đổi hai thứ cùng lúc nên chẳng ai biết thứ nào có ích. Chị muốn lọc ra những lần so sánh rõ ràng.',
    spec: ['`runs` is a list of `(settings, hours)`. `settings` is a dict and every run has the same keys. `hours` is an int.¦`runs` là danh sách các cặp `(settings, hours)`. `settings` là dict, lần thử nào cũng có cùng các khoá. `hours` là số nguyên.',
      'Compare each run with the run just before it. Keep the pair only when exactly one setting changed.¦Bạn so mỗi lần thử với lần ngay trước nó. Chỉ giữ lại khi có đúng một mức pha thay đổi.',
      'Return a list of `(name, gain)` in the order of the runs. `name` is the setting that changed and `gain` is the new hours minus the old hours. Return `[]` when there is no such pair.¦Bạn trả về danh sách `(name, gain)` theo thứ tự các lần thử. `name` là tên mức pha đã đổi, `gain` là số giờ mới trừ số giờ cũ. Không có cặp nào thì trả `[]`.',
      "By hand: from wax 5, wick 2 (8 hours) to wax 6, wick 2 (11 hours), only wax changed, so you keep `('wax', 3)`.¦Tính tay: từ wax 5, wick 2 (cháy 8 giờ) sang wax 6, wick 2 (cháy 11 giờ) thì chỉ có wax đổi, nên bạn giữ `('wax', 3)`."],
    ham: 'clean_changes(runs)',
    giai: `
found = []
for (old, h0), (new, h1) in zip(runs, runs[1:]):
    changed = [k for k in new if new[k] != old[k]]
    if len(changed) == 1:
        found.append((changed[0], h1 - h0))
return found`,
    ca: [["[({'wax':5,'wick':2},8), ({'wax':6,'wick':2},11), ({'wax':7,'wick':3},9)]", "[('wax', 3)]", 'Two settings changed in the last step.¦Ở bước cuối có hai mức pha đổi cùng lúc.'],
      ["[({'wax':5},8), ({'wax':5},9)]", '[]', 'Nothing changed between these two runs.¦Giữa hai lần này không có mức pha nào đổi.'],
      ["[({'a':1,'b':1},4), ({'a':1,'b':2},7), ({'a':1,'b':3},5)]", "[('b', 3), ('b', -2)]", 'Compare with the run just before, not with the first one.¦So với lần ngay trước, đừng so với lần đầu tiên.'],
      ['[]', '[]', 'An empty notebook has no pairs.¦Sổ trống thì chưa có cặp nào.']],
    sai: [['Two changes at once prove nothing about either one.¦Đổi hai thứ cùng lúc thì chưa kết luận được gì.', 'len(changed) == 1', 'len(changed) >= 1'],
      ['The gain is new minus old.¦Mức tăng bằng số mới trừ số cũ.', 'h1 - h0', 'h0 - h1'],
      ['Compare neighbours, not every run with the first.¦Bạn so hai lần liền nhau, đừng so tất cả với lần đầu.', 'zip(runs, runs[1:])', 'zip(runs[:1]*len(runs), runs[1:])']],
    khac: `
result = []
for i in range(1, len(runs)):
    before, after = runs[i-1], runs[i]
    names = []
    for key, value in before[0].items():
        if after[0][key] != value:
            names.append(key)
    if len(names) == 1:
        result.append((names[0], after[1] - before[1]))
return result`,
    goiY: 'Collect the names of the settings that differ, then count them.¦Bạn gom tên các mức pha khác nhau rồi đếm xem có mấy tên.',
    gt: 'The first step changed wax alone, so 3 extra hours belong to wax. The next step changed two settings and must be left out. One change at a time is slower, but each result means something.¦Bước đầu chỉ đổi wax nên 3 giờ tăng thêm là nhờ wax. Bước sau đổi hai thứ nên phải bỏ ra. Đổi từng thứ một thì chậm hơn, bù lại kết quả nào cũng nói lên được điều gì đó.',
    mau: 'teams keep the same kind of log for training runs. Tools that track experiments compare two runs setting by setting, exactly like this loop.¦các đội cũng ghi sổ như vậy cho từng lượt huấn luyện. Công cụ theo dõi thí nghiệm so hai lượt theo từng mức chỉnh, đúng như vòng lặp này.',
  }));
